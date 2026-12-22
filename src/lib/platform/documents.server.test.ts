import { describe, expect, it } from "vitest";
import {
  extractDocumentContent,
  MAX_DOCUMENT_BYTES,
  rankDocumentChunks,
  validateUploadFile,
} from "./documents.server";

function createSyntheticPdf(): Uint8Array {
  const stream =
    "BT /F1 12 Tf 72 720 Td (Synthetic PDF research text validates extraction and ingestion.) Tj ET";
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    `5 0 obj\n<< /Length ${new TextEncoder().encode(stream).length} >>\nstream\n${stream}\nendstream\nendobj\n`,
  ];
  const parts = ["%PDF-1.4\n"];
  const encoder = new TextEncoder();
  const offsets = [0];
  for (const object of objects) {
    offsets.push(encoder.encode(parts.join("")).length);
    parts.push(object);
  }
  const xrefOffset = encoder.encode(parts.join("")).length;
  parts.push(
    "xref\n0 6\n0000000000 65535 f \n" +
      offsets
        .slice(1)
        .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
        .join(""),
  );
  parts.push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);
  return encoder.encode(parts.join(""));
}

describe("document upload and processing", () => {
  it("validates allowed extensions, file sizes, and sanitizes traversal names", () => {
    const validated = validateUploadFile({
      name: "../../papers/clinical<study>.pdf",
      size: 2048,
      type: "application/pdf",
    });
    expect(validated.ext).toBe(".pdf");
    expect(validated.safeName).not.toContain("..");
    expect(validated.safeName).not.toContain("/");

    expect(() =>
      validateUploadFile({ name: "script.exe", size: 100, type: "application/octet-stream" }),
    ).toThrow(/Unsupported file type/);

    expect(() => validateUploadFile({ name: "empty.txt", size: 0, type: "text/plain" })).toThrow(
      /empty/,
    );

    expect(() =>
      validateUploadFile({ name: "huge.pdf", size: 12 * 1024 * 1024, type: "application/pdf" }),
    ).toThrow(/10 MB/);
  });

  it("rejects MIME types that conflict with the file extension", () => {
    expect(() =>
      validateUploadFile({
        name: "research.txt",
        size: 100,
        type: "application/pdf",
      }),
    ).toThrow(/content type does not match/);

    expect(() =>
      validateUploadFile({
        name: "research.pdf",
        size: 100,
        type: "text/plain",
      }),
    ).toThrow(/content type does not match/);

    expect(
      validateUploadFile({
        name: "generic.txt",
        size: 100,
        type: "application/octet-stream",
      }).ext,
    ).toBe(".txt");
  });

  it("accepts the exact upload size limit and rejects non-finite sizes", () => {
    expect(
      validateUploadFile({
        name: "boundary.txt",
        size: MAX_DOCUMENT_BYTES,
        type: "text/plain",
      }).ext,
    ).toBe(".txt");

    expect(() =>
      validateUploadFile({
        name: "too-large.txt",
        size: MAX_DOCUMENT_BYTES + 1,
        type: "text/plain",
      }),
    ).toThrow(/10 MB/);
    expect(() =>
      validateUploadFile({
        name: "not-finite.txt",
        size: Number.POSITIVE_INFINITY,
        type: "text/plain",
      }),
    ).toThrow(/empty/);
  });

  it("extracts normalized synthetic TXT content and rejects unreadable short text", async () => {
    const text =
      "Synthetic research text\0 with multiple lines.\n\n\n\nThis content is long enough for safe document extraction.";
    const extracted = await extractDocumentContent(new TextEncoder().encode(text), ".txt");

    expect(extracted.text).not.toContain("\0");
    expect(extracted.text).not.toContain("\n\n\n");
    expect(extracted.pageCount).toBeNull();
    expect(extracted.contentHash).toHaveLength(64);
    expect(extracted.wordCount).toBeGreaterThan(10);

    await expect(
      extractDocumentContent(new TextEncoder().encode("Too short."), ".txt"),
    ).rejects.toThrow(/Very little or no readable text/);
  });

  it("extracts text from a valid synthetic PDF", async () => {
    const extracted = await extractDocumentContent(createSyntheticPdf(), ".pdf");

    expect(extracted.pageCount).toBe(1);
    expect(extracted.text).toContain("Synthetic PDF research text");
    expect(extracted.contentHash).toHaveLength(64);
    expect(extracted.chunks.length).toBeGreaterThan(0);
  });

  it("rejects spoofed PDFs missing the %PDF- header", async () => {
    const fakePdf = new TextEncoder().encode("This is plain text disguised as a PDF file.");
    await expect(extractDocumentContent(fakePdf, ".pdf")).rejects.toThrow(/valid PDF/);
  });

  it("extracts, chunks, and ranks markdown research documents accurately", async () => {
    const sample = `# SGLT2 Inhibitors in Heart Failure
This randomized controlled trial evaluated empagliflozin in adults with chronic heart failure.
Participants assigned to the SGLT2 inhibitor arm experienced reduced hospitalization for heart failure compared with placebo.
Adverse events included mild genital mycotic infections, and renal function monitoring was recommended during follow-up.

# Study Limitations
The follow-up duration was 16 months and excluded patients with severe kidney impairment.`;

    const extracted = await extractDocumentContent(new TextEncoder().encode(sample), ".md");
    expect(extracted.wordCount).toBeGreaterThan(30);
    expect(extracted.chunks.length).toBeGreaterThanOrEqual(1);
    expect(extracted.contentHash).toHaveLength(64);

    const ranked = rankDocumentChunks(
      extracted.chunks.map((c) => ({
        id: `c_${c.chunkIndex}`,
        documentId: "doc_1",
        chunkIndex: c.chunkIndex,
        content: c.content,
      })),
      "hospitalization heart failure empagliflozin",
      3,
    );
    expect(ranked.length).toBeGreaterThanOrEqual(1);
    expect(ranked[0]!.score).toBeGreaterThan(0);
    expect(ranked[0]!.excerpt.toLowerCase()).toContain("empagliflozin");
  });
});

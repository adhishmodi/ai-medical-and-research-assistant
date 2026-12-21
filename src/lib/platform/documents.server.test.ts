import { describe, expect, it } from "vitest";
import { extractDocumentContent, rankDocumentChunks, validateUploadFile } from "./documents.server";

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

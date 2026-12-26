import type { Source } from "@/data/mockResponses";

export type CitationFormat = "plain" | "apa" | "vancouver" | "bibtex";

export function isSafeHttpUrl(url: string | undefined | null): url is string {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Evidence links must identify a specific record or information page.
 * Platform homepages and broad catalogue landing pages are not citations.
 */
export function isSpecificEvidenceUrl(url: string | undefined | null): url is string {
  if (!isSafeHttpUrl(url)) return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    const path = parsed.pathname.replace(/\\/+$/, "").toLowerCase();
    if (!path) return false;

    if (
      (parsed.hostname === "pubmed.ncbi.nlm.nih.gov" ||
        parsed.hostname === "www.ncbi.nlm.nih.gov") &&
      !/^\\/\\d+$/.test(path)
    ) {
      return false;
    }

    if (
      (parsed.hostname === "www.who.int" || parsed.hostname === "who.int") &&
      (path === "/health-topics" || path === "/news" || path === "/")
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export function cleanTextEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : "";
    })
    .replace(/&#([0-9]+);/g, (_, code) => {
      const num = Number(code);
      return Number.isFinite(num) && num > 0 && num <= 0x10ffff ? String.fromCodePoint(num) : "";
    })
    .replace(/&beta;/gi, "β")
    .replace(/&alpha;/gi, "α")
    .replace(/&gamma;/gi, "γ")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatSourceCitation(source: Source, format: CitationFormat = "plain"): string {
  const title = cleanTextEntities(source.title).replace(/\.$/, "");
  const org = cleanTextEntities(source.organization || "Unknown source");
  const year = source.publicationYear ? String(source.publicationYear).trim() : "";
  const url = isSafeHttpUrl(source.url) ? source.url : "";

  switch (format) {
    case "apa": {
      const datePart = year ? `(${year})` : "(n.d.)";
      return [`${org}.`, `${datePart}.`, `${title}.`, url].filter(Boolean).join(" ");
    }
    case "vancouver": {
      const parts = [org, `${title}.`];
      if (year) parts.push(`${year}.`);
      if (url) parts.push(`Available from: ${url}`);
      return parts.join(" ");
    }
    case "bibtex": {
      const keySlug = `${org}_${year || "nd"}_${title}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 40);
      const escape = (s: string) => s.replace(/[{}]/g, "");
      const lines = [
        `@misc{${keySlug || "source"},`,
        `  title = {${escape(title)}},`,
        `  author = {{${escape(org)}}},`,
      ];
      if (year) lines.push(`  year = {${escape(year)}},`);
      if (url) lines.push(`  howpublished = {\\url{${escape(url)}}},`);
      if (source.studyType) lines.push(`  note = {${escape(source.studyType)}},`);
      lines.push("}");
      return lines.join("\n");
    }
    case "plain":
    default: {
      return [title, org, year, url].filter(Boolean).join(". ");
    }
  }
}

export function exportBibliography(sources: Source[], format: "bibtex" | "markdown"): string {
  if (format === "bibtex") {
    return sources.map((source) => formatSourceCitation(source, "bibtex")).join("\n\n");
  }
  const lines = [
    "# Bibliography — AI Medical & Research Assistant",
    "",
    `Exported ${new Date().toISOString().slice(0, 10)} · ${sources.length} source(s)`,
    "",
    ...sources.map((source, index) => {
      const url = isSafeHttpUrl(source.url) ? source.url : "";
      const meta = [
        source.organization,
        source.publicationYear ? `Published ${source.publicationYear}` : "",
        source.studyType ?? "",
      ]
        .filter(Boolean)
        .join(" · ");
      const titleLine = url ? `[${source.title}](${url})` : source.title;
      return `${index + 1}. ${titleLine}\n   - ${meta}`;
    }),
    "",
    "---",
    "Verify all references directly against the linked authoritative source records.",
  ];
  return lines.join("\n");
}

export function triggerTextDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

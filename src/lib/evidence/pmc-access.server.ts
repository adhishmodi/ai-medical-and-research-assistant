import { fetchWithTimeout } from "@/lib/server-fetch";
import { waitForEvidenceRequestSlot } from "./rate-limit.server";

export type PmcAccessMetadata = {
  pmcid: string;
  access: "open" | "restricted" | "unavailable";
  license?: string;
  fullTextUrl?: string;
};

// Conservative reuse allow-list. The OA service is authoritative for the
// article-level license; a PMCID alone does not imply reusable full text.
const REUSABLE_LICENSES = new Set([
  "CC0",
  "CC BY",
  "CC BY 2.0",
  "CC BY 3.0",
  "CC BY 4.0",
  "CC BY-SA",
  "CC BY-SA 2.0",
  "CC BY-SA 3.0",
  "CC BY-SA 4.0",
  "CC BY-NC",
  "CC BY-NC 2.0",
  "CC BY-NC 3.0",
  "CC BY-NC 4.0",
  "CC BY-NC-SA",
  "CC BY-NC-SA 2.0",
  "CC BY-NC-SA 3.0",
  "CC BY-NC-SA 4.0",
]);

function decodeXml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .trim();
}

export async function lookupPmcAccess(pmcid: string): Promise<PmcAccessMetadata> {
  const normalized = pmcid.trim().toUpperCase();
  if (!/^PMC\d+$/.test(normalized)) {
    return { pmcid: normalized, access: "unavailable" };
  }

  try {
    await waitForEvidenceRequestSlot("ncbi-pmc-oa", 100);
    const response = await fetchWithTimeout(
      `https://www.ncbi.nlm.nih.gov/pmc/utils/oa/oa.fcgi?id=${encodeURIComponent(normalized)}`,
      { headers: { Accept: "application/xml" } },
      8000,
    );
    if (!response.ok) return { pmcid: normalized, access: "unavailable" };

    const xml = await response.text();
    const record = xml.match(/<record\b[^>]*>/i)?.[0];
    if (!record) return { pmcid: normalized, access: "restricted" };

    const license = decodeXml(record.match(/\blicense="([^"]+)"/i)?.[1] ?? "");
    const href = decodeXml(xml.match(/<link\b[^>]*\bhref="([^"]+)"/i)?.[1] ?? "");
    if (!license || !REUSABLE_LICENSES.has(license) || !href) {
      return { pmcid: normalized, access: "restricted", ...(license ? { license } : {}) };
    }

    return {
      pmcid: normalized,
      access: "open",
      license,
      fullTextUrl: `https://www.ebi.ac.uk/europepmc/webservices/rest/${normalized}/fullTextXML`,
    };
  } catch {
    return { pmcid: normalized, access: "unavailable" };
  }
}

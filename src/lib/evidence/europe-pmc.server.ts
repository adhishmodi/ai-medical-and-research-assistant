import { fetchWithTimeout } from "@/lib/server-fetch";
import type { EvidenceRecord, EvidenceSourceType } from "./types";
import { lookupPmcAccess } from "./pmc-access.server";
import { waitForEvidenceRequestSlot } from "./rate-limit.server";

type EuropePmcItem = {
  id?: string;
  source?: string;
  pmid?: string;
  pmcid?: string;
  doi?: string;
  title?: string;
  authorString?: string;
  firstPublicationDate?: string;
  journalTitle?: string;
  abstractText?: string;
  isOpenAccess?: string;
  pubTypeList?: { pubType?: string[] };
};

function clean(value?: string): string {
  return (value ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function classifySource(item: EuropePmcItem): EvidenceSourceType {
  const types = (item.pubTypeList?.pubType ?? []).join(" ").toLowerCase();
  return types.includes("systematic review") || types.includes("meta-analysis")
    ? "systematic_review"
    : "research_article";
}

async function normalizeEuropePmcItem(
  item: EuropePmcItem,
  retrievalQueryId: string,
): Promise<EvidenceRecord | null> {
  const pmid = clean(item.pmid);
  const pmcid = clean(item.pmcid).toUpperCase();
  const doi = clean(item.doi);
  const id = clean(item.id);
  const title = clean(item.title);
  if (!title || (!pmid && !pmcid && !id)) return null;

  const access = pmcid && item.isOpenAccess === "Y" ? await lookupPmcAccess(pmcid) : null;
  const canonicalUrl = pmid
    ? `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(pmid)}/`
    : pmcid
      ? `https://europepmc.org/article/PMC/${encodeURIComponent(pmcid)}`
      : `https://europepmc.org/article/${encodeURIComponent(item.source ?? "EXT")}/${encodeURIComponent(id)}`;
  const authors = clean(item.authorString)
    .split(",")
    .map((author) => author.trim())
    .filter(Boolean);

  return {
    id: pmid ? `pmid:${pmid}` : `europepmc:${id || pmcid}`,
    source: "europe_pmc",
    discoverySources: ["europe_pmc"],
    sourceType: classifySource(item),
    title,
    ...(authors.length ? { authors } : {}),
    ...(clean(item.abstractText) ? { abstract: clean(item.abstractText) } : {}),
    ...(clean(item.firstPublicationDate)
      ? { publicationDate: clean(item.firstPublicationDate) }
      : {}),
    ...(clean(item.journalTitle) ? { journal: clean(item.journalTitle) } : {}),
    identifiers: {
      ...(pmid ? { pmid } : {}),
      ...(pmcid ? { pmcid } : {}),
      ...(doi ? { doi } : {}),
      sourceId: id,
    },
    canonicalUrl,
    ...(access?.fullTextUrl ? { fullTextUrl: access.fullTextUrl } : {}),
    fullTextAccess: access?.access ?? "not_checked",
    ...(access?.license ? { license: access.license } : {}),
    studyType: (item.pubTypeList?.pubType ?? []).slice(0, 3).join("; ") || "Biomedical study",
    retrievalQueryId,
    retrievedAt: new Date().toISOString(),
  };
}

export async function searchEuropePmc(
  query: string,
  limit = 5,
  retrievalQueryId = "assistant-request",
): Promise<EvidenceRecord[]> {
  const params = new URLSearchParams({
    query,
    format: "json",
    pageSize: String(Math.max(1, Math.min(10, limit))),
    resultType: "core",
    sort: "RELEVANCE",
  });
  await waitForEvidenceRequestSlot("europe-pmc", 100);
  const response = await fetchWithTimeout(
    `https://www.ebi.ac.uk/europepmc/webservices/rest/search?${params}`,
    { headers: { Accept: "application/json" } },
    10000,
  );
  if (!response.ok) throw new Error(`Europe PMC search returned ${response.status}`);

  const payload = (await response.json()) as { resultList?: { result?: EuropePmcItem[] } };
  const items = payload.resultList?.result ?? [];
  const records: Array<EvidenceRecord | null> = new Array(items.length);
  let nextIndex = 0;

  const worker = async () => {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      const item = items[index];
      if (item) {
        records[index] = await normalizeEuropePmcItem(item, retrievalQueryId);
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(3, items.length) }, () => worker()));
  return records.filter((record): record is EvidenceRecord => record !== null);
}

import { searchPubMed, type PubMedArticle } from "@/lib/pubmed.server";
import { searchTrustedSources, type TrustedSource } from "@/lib/trusted-sources.server";
import type { EvidenceQueryPlan, EvidenceRecord, SourceAdapterResult } from "./types";
import { deduplicateEvidence } from "./dedupe";
import { searchEuropePmc } from "./europe-pmc.server";
import {
  isSourceCircuitOpen,
  recordSourceFailure,
  recordSourceSuccess,
} from "./circuit-breaker.server";

export type EvidenceAdapter = {
  id: string;
  search(query: string, limit: number): Promise<EvidenceRecord[]>;
};

function now(): string {
  return new Date().toISOString();
}

function fromPubMed(article: PubMedArticle, query: string): EvidenceRecord {
  return {
    id: `pmid:${article.pmid}`,
    source: "pubmed",
    discoverySources: ["pubmed"],
    sourceType: /systematic review|meta-analysis/i.test(article.studyType)
      ? "systematic_review"
      : "research_article",
    title: article.title,
    abstract: article.abstract,
    publicationDate: article.publicationDate,
    identifiers: { pmid: article.pmid },
    canonicalUrl: article.url,
    fullTextAccess: "not_checked",
    studyType: article.studyType,
    journal: article.journal,
    retrievalQueryId: query,
    retrievedAt: now(),
  };
}

function fromTrusted(source: TrustedSource, index: number, query: string): EvidenceRecord {
  const organization = source.organization.toLowerCase();
  return {
    id: `guidance:${organization}:${index}:${source.url}`,
    source: organization.includes("who") ? "who" : "medlineplus",
    discoverySources: [organization.includes("who") ? "who" : "medlineplus"],
    sourceType: "patient_guidance",
    title: source.title,
    organization: source.organization,
    abstract: source.description,
    identifiers: { sourceId: source.url },
    canonicalUrl: source.url,
    fullTextAccess: "not_checked",
    retrievalQueryId: query,
    retrievedAt: now(),
  };
}

export const evidenceAdapters: EvidenceAdapter[] = [
  {
    id: "pubmed",
    async search(query, limit) {
      return (await searchPubMed(query, limit)).map((article) => fromPubMed(article, query));
    },
  },
  {
    id: "europe_pmc",
    search: (query, limit) => searchEuropePmc(query, limit, query),
  },
  {
    id: "trusted_guidance",
    async search(query, limit) {
      return (await searchTrustedSources(query, limit)).map((source, index) =>
        fromTrusted(source, index, query),
      );
    },
  },
];

export type EvidenceAdapterRun = {
  records: EvidenceRecord[];
  results: SourceAdapterResult[];
};

async function runWithOneRetry(
  adapter: EvidenceAdapter,
  query: string,
  limit: number,
): Promise<EvidenceRecord[]> {
  try {
    return await adapter.search(query, limit);
  } catch (firstError) {
    try {
      return await adapter.search(query, limit);
    } catch (secondError) {
      throw secondError ?? firstError;
    }
  }
}

export async function retrieveEvidenceFromAdapters(
  query: string,
  limit = 5,
  adapters: EvidenceAdapter[] = evidenceAdapters,
): Promise<EvidenceAdapterRun> {
  const settled = await Promise.all(
    adapters.map(async (adapter): Promise<SourceAdapterResult> => {
      const started = performance.now();
      if (isSourceCircuitOpen(adapter.id)) {
        return {
          source: adapter.id,
          records: [],
          status: "unavailable",
          retrievedAt: now(),
          latencyMs: 0,
          errorCode: "circuit_open",
        };
      }
      try {
        const records = await runWithOneRetry(adapter, query, limit);
        recordSourceSuccess(adapter.id);
        return {
          source: adapter.id,
          records,
          status: records.length ? "ok" : "empty",
          retrievedAt: now(),
          latencyMs: Number((performance.now() - started).toFixed(1)),
        };
      } catch {
        recordSourceFailure(adapter.id);
        return {
          source: adapter.id,
          records: [],
          status: "unavailable",
          retrievedAt: now(),
          latencyMs: Number((performance.now() - started).toFixed(1)),
          errorCode: "source_unavailable",
        };
      }
    }),
  );
  return {
    records: deduplicateEvidence(settled.flatMap((result) => result.records)),
    results: settled,
  };
}

export function toLegacyEvidence(records: EvidenceRecord[]): {
  articles: PubMedArticle[];
  trusted: TrustedSource[];
} {
  const articles = records
    .filter(
      (record) =>
        record.sourceType === "research_article" || record.sourceType === "systematic_review",
    )
    .map((record) => ({
      pmid: record.identifiers.pmid ?? record.identifiers.pmcid ?? record.id,
      title: record.title,
      journal: record.journal ?? record.source,
      publicationDate: record.publicationDate ?? "",
      abstract: record.abstract ?? "",
      url: record.canonicalUrl,
      studyType: record.studyType ?? "Biomedical study",
      sourceLabel: record.source === "europe_pmc" ? "Europe PMC" : "PubMed",
    }));
  const trusted = records
    .filter(
      (record) =>
        record.sourceType === "patient_guidance" || record.sourceType === "clinical_guideline",
    )
    .map((record) => ({
      title: record.title,
      organization: record.organization ?? record.source,
      description: record.abstract ?? "",
      url: record.canonicalUrl,
      category: "guidance" as const,
    }));
  return { articles, trusted };
}

/** Executes only the source-specific query variants declared by the planner. */
export async function retrieveEvidenceFromPlan(
  plan: EvidenceQueryPlan,
  limit = 5,
  adapters: EvidenceAdapter[] = evidenceAdapters,
): Promise<EvidenceAdapterRun> {
  const settled = await Promise.all(
    adapters.map(async (adapter): Promise<SourceAdapterResult> => {
      const started = performance.now();
      if (isSourceCircuitOpen(adapter.id)) {
        return {
          source: adapter.id,
          records: [],
          status: "unavailable",
          retrievedAt: now(),
          latencyMs: 0,
          errorCode: "circuit_open",
        };
      }
      const sourceQueries = plan.queries.filter((item) => item.source === adapter.id).slice(0, 2);
      const queries = sourceQueries.length
        ? sourceQueries
        : [
            {
              source: adapter.id,
              query: plan.originalQuestion,
              purpose: "Original query fallback.",
            },
          ];
      const results = await Promise.all(
        queries.map(async (item) => {
          try {
            return {
              ok: true as const,
              records: await runWithOneRetry(adapter, item.query, limit),
            };
          } catch {
            return { ok: false as const, records: [] as EvidenceRecord[] };
          }
        }),
      );
      const successful = results.filter((item) => item.ok);
      const records = successful.flatMap((item) => item.records);
      if (successful.length > 0) recordSourceSuccess(adapter.id);
      else recordSourceFailure(adapter.id);
      return {
        source: adapter.id,
        records,
        status: successful.length ? (records.length ? "ok" : "empty") : "unavailable",
        retrievedAt: now(),
        latencyMs: Number((performance.now() - started).toFixed(1)),
        ...(!successful.length ? { errorCode: "source_unavailable" } : {}),
      };
    }),
  );
  return {
    records: deduplicateEvidence(settled.flatMap((result) => result.records)),
    results: settled,
  };
}

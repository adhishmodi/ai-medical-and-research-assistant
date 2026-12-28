import { keywordMatchScore } from "@/lib/relevance";
import { createFileRoute } from "@tanstack/react-router";
import type { Source } from "@/data/mockResponses";
import { classifyEvidence } from "@/lib/assistant-core.server";
import { isSafeHttpUrl } from "@/lib/citations";
import { searchPubMed } from "@/lib/pubmed.server";
import { retrieveRagEvidenceDetailed } from "@/lib/rag/index.server";
import { isRagDatabaseConfigured } from "@/lib/rag/supabase.server";
import { searchTrustedSources } from "@/lib/trusted-sources.server";
import type { EvidenceRecord } from "@/lib/evidence/types";
import { extractStudyEvidence } from "@/lib/evidence/extraction";
import { compareStudyEvidence } from "@/lib/evidence/comparison";

export const Route = createFileRoute("/api/evidence/search")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: {
          query?: unknown;
          sourceType?: unknown;
          limit?: unknown;
          yearFrom?: unknown;
          yearTo?: unknown;
          studyType?: unknown;
          minSimilarity?: unknown;
          topK?: unknown;
        };
        try {
          body = (await request.json()) as typeof body;
        } catch {
          return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
        }

        const query = typeof body.query === "string" ? body.query.trim().replace(/\s+/g, " ") : "";
        if (query.length < 3 || query.length > 500) {
          return Response.json(
            { error: "Search query must be between 3 and 500 characters." },
            { status: 400 },
          );
        }

        const sourceType =
          body.sourceType === "pubmed" || body.sourceType === "guidance" ? body.sourceType : "all";
        const limit =
          typeof body.limit === "number" && Number.isFinite(body.limit)
            ? Math.min(12, Math.max(1, Math.round(body.limit)))
            : 8;
        const yearFrom =
          typeof body.yearFrom === "string" && /^\d{4}$/.test(body.yearFrom.trim())
            ? body.yearFrom.trim()
            : undefined;
        const yearTo =
          typeof body.yearTo === "string" && /^\d{4}$/.test(body.yearTo.trim())
            ? body.yearTo.trim()
            : undefined;
        const studyTypeFilter =
          typeof body.studyType === "string" ? body.studyType.trim().toLowerCase() : "";
        const topK =
          typeof body.topK === "number" && Number.isFinite(body.topK)
            ? Math.min(20, Math.max(1, Math.round(body.topK)))
            : 8;
        const minSimilarity =
          typeof body.minSimilarity === "number" && Number.isFinite(body.minSimilarity)
            ? Math.min(1, Math.max(0, body.minSimilarity))
            : 0.45;

        const wantPubmed = sourceType === "all" || sourceType === "pubmed";
        const wantGuidance = sourceType === "all" || sourceType === "guidance";
        const ragConfigured = isRagDatabaseConfigured();

        const [pubmedRes, trustedRes, ragRes] = await Promise.allSettled([
          wantPubmed ? searchPubMed(query, limit) : Promise.resolve([]),
          wantGuidance ? searchTrustedSources(query, limit) : Promise.resolve([]),
          ragConfigured
            ? retrieveRagEvidenceDetailed(query, {
                topK,
                minSimilarity,
                sourceType,
                ...(yearFrom ? { yearFrom } : {}),
                ...(yearTo ? { yearTo } : {}),
                ...(studyTypeFilter ? { studyType: studyTypeFilter } : {}),
              })
            : Promise.resolve(null),
        ]);

        const warnings: string[] = [];
        const sources: Source[] = [];

        let pubmedStatus: "ok" | "skipped" | "unavailable" = wantPubmed ? "ok" : "skipped";
        if (wantPubmed) {
          if (pubmedRes.status === "fulfilled") {
            for (const article of pubmedRes.value) {
              const classification = classifyEvidence(article.studyType);
              sources.push({
                title: article.title,
                organization: article.journal || "PubMed",
                description: article.abstract || `PubMed record for PMID ${article.pmid}.`,
                url: article.url,
                category: "research",
                ...(article.publicationDate ? { publicationYear: article.publicationDate } : {}),
                studyType: classification.normalized,
                evidenceLevel: classification.level,
                relevance: keywordMatchScore(query, article.title, article.abstract),
                relevanceMethod: "keyword_overlap",
              });
            }
          } else {
            pubmedStatus = "unavailable";
            warnings.push("PubMed retrieval is temporarily unavailable.");
          }
        }

        let trustedStatus: "ok" | "skipped" | "unavailable" = wantGuidance ? "ok" : "skipped";
        if (wantGuidance) {
          if (trustedRes.status === "fulfilled") {
            for (const source of trustedRes.value) {
              sources.push({
                title: source.title,
                organization: source.organization,
                description: source.description,
                url: source.url,
                category: "guidance",
                studyType: "Authoritative health guidance",
                evidenceLevel: "not_applicable",
                relevance: keywordMatchScore(query, source.title, source.description),
                relevanceMethod: "keyword_overlap",
              });
            }
          } else {
            trustedStatus = "unavailable";
            warnings.push("WHO/MedlinePlus guidance retrieval is temporarily unavailable.");
          }
        }

        let ragStatus: "ok" | "not_configured" | "unavailable" = ragConfigured
          ? "ok"
          : "not_configured";
        let ragDiagnostics: {
          count: number;
          removedAsDuplicate: number;
          removedByThreshold: number;
          removedByFilter: number;
          latencyMs: number;
        } | null = null;

        if (ragConfigured) {
          if (ragRes.status === "fulfilled" && ragRes.value) {
            ragDiagnostics = {
              count: ragRes.value.matches.length,
              removedAsDuplicate: ragRes.value.removedAsDuplicate,
              removedByThreshold: ragRes.value.removedByThreshold,
              removedByFilter: ragRes.value.removedByFilter,
              latencyMs: ragRes.value.latencyMs,
            };
            for (const match of ragRes.value.matches) {
              sources.push({
                title: match.title,
                organization: match.organization,
                description: match.content,
                url: match.source_url,
                category: match.source_type === "pubmed" ? "research" : "guidance",
                ...(match.publication_year ? { publicationYear: match.publication_year } : {}),
                ...(match.study_type ? { studyType: match.study_type } : {}),
                evidenceLevel:
                  match.source_type === "pubmed"
                    ? classifyEvidence(match.study_type ?? "").level
                    : "not_applicable",
                relevance: Math.round(Math.max(0, Math.min(1, match.similarity)) * 100),
                relevanceMethod: "vector_similarity",
              });
            }
          } else {
            ragStatus = "unavailable";
            warnings.push("Semantic RAG retrieval is temporarily unavailable.");
          }
        }

        // Deduplicate & apply year/study filters honestly on returned sources
        const seen = new Set<string>();
        const filtered = sources.filter((source) => {
          if (!isSafeHttpUrl(source.url) || seen.has(source.url)) return false;
          if (yearFrom) {
            const y = source.publicationYear ? parseInt(source.publicationYear, 10) : NaN;
            if (!Number.isFinite(y) || y < parseInt(yearFrom, 10)) return false;
          }
          if (yearTo) {
            const y = source.publicationYear ? parseInt(source.publicationYear, 10) : NaN;
            if (!Number.isFinite(y) || y > parseInt(yearTo, 10)) return false;
          }
          if (studyTypeFilter) {
            const haystack = `${source.studyType ?? ""} ${source.title}`.toLowerCase();
            if (!haystack.includes(studyTypeFilter)) return false;
          }
          seen.add(source.url);
          return true;
        });

        const evidenceRecords: EvidenceRecord[] = [];
        const retrievedAt = new Date().toISOString();
        if (pubmedRes.status === "fulfilled") {
          for (const article of pubmedRes.value) {
            if (!filtered.some((source) => source.url === article.url)) continue;
            evidenceRecords.push({
              id: `pmid:${article.pmid}`,
              source: "pubmed",
              sourceType: /systematic review|meta-analysis/i.test(article.studyType)
                ? "systematic_review"
                : "research_article",
              title: article.title,
              ...(article.abstract ? { abstract: article.abstract } : {}),
              ...(article.publicationDate ? { publicationDate: article.publicationDate } : {}),
              identifiers: { pmid: article.pmid },
              canonicalUrl: article.url,
              fullTextAccess: "not_checked",
              studyType: article.studyType,
              journal: article.journal,
              retrievalQueryId: query,
              retrievedAt,
            });
          }
        }
        if (trustedRes.status === "fulfilled") {
          for (const source of trustedRes.value) {
            if (!filtered.some((item) => item.url === source.url)) continue;
            evidenceRecords.push({
              id: `guidance:${source.url}`,
              source: source.organization.toLowerCase().includes("who") ? "who" : "medlineplus",
              sourceType: "patient_guidance",
              title: source.title,
              organization: source.organization,
              abstract: source.description,
              identifiers: { sourceId: source.url },
              canonicalUrl: source.url,
              fullTextAccess: "not_checked",
              retrievalQueryId: query,
              retrievedAt,
            });
          }
        }
        const extractedStudies = evidenceRecords.map(extractStudyEvidence);
        const studyComparison = compareStudyEvidence(extractedStudies);

        return Response.json({
          query,
          sources: filtered,
          studies: extractedStudies,
          studyTitles: Object.fromEntries(
            evidenceRecords.map((record) => [record.id, record.title]),
          ),
          directionalDisagreements: studyComparison.directionalDisagreements,
          status: {
            pubmed: pubmedStatus,
            trusted: trustedStatus,
            rag: ragStatus,
          },
          ragDiagnostics,
          warnings,
        });
      },
    },
  },
});

export type TrustedSource = {
  title: string;
  organization: string;
  description: string;
  url: string;
  category: "guidance";
};

import { fetchWithTimeout } from "@/lib/server-fetch";

const SEARCH_STOP_WORDS = new Set([
  "a",
  "about",
  "an",
  "and",
  "are",
  "be",
  "between",
  "can",
  "current",
  "does",
  "do",
  "for",
  "from",
  "findings",
  "how",
  "in",
  "latest",
  "of",
  "on",
  "research",
  "say",
  "studies",
  "study",
  "the",
  "to",
  "what",
  "which",
  "with",
  "health",
  "medical",
  "condition",
  "conditions",
  "disease",
  "diseases",
  "information",
  "topic",
  "topics",
  "care",
  "patient",
  "patients",
  "people",
  "treatment",
  "treatments",
  "management",
  "overview",
  "general",
  "common",
]);

function clean(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ");
}

function stripHtml(value: string): string {
  return clean(value.replace(/<[^>]*>/g, " "));
}

function cleanMarkup(value: string): string {
  return stripHtml(decodeHtml(value)).replace(/&lt;/g, "<").trim();
}

function buildFallbackQueries(query: string): string[] {
  const terms = query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .map((term) => term.replace(/^-+|-+$/g, ""))
    .filter((term) => term.length >= 3 && !SEARCH_STOP_WORDS.has(term));

  const uniqueTerms = [...new Set(terms)].slice(0, 8);
  if (uniqueTerms.length === 0) return [];

  return [...new Set([uniqueTerms.join(" "), uniqueTerms.slice(0, 5).join(" ")])];
}

function normalizeTrustedUrl(url: string, organization: "who" | "medlineplus"): string {
  const value = clean(decodeHtml(url));
  if (!value) return "";

  try {
    const parsed = new URL(
      value,
      organization === "who" ? "https://www.who.int" : "https://medlineplus.gov",
    );

    if (parsed.protocol !== "https:") return "";

    const allowed =
      organization === "who"
        ? parsed.hostname === "www.who.int" || parsed.hostname === "who.int"
        : parsed.hostname === "medlineplus.gov" || parsed.hostname.endsWith(".nlm.nih.gov");

    const path = parsed.pathname.replace(/\/+$/, "").toLowerCase();
    if (!allowed || !path) return "";
    if (organization === "who" && (path === "/health-topics" || path === "/news" || path === "/")) {
      return "";
    }
    return parsed.toString();
  } catch {
    return "";
  }
}

async function searchMedlinePlus(query: string, limit = 4): Promise<TrustedSource[]> {
  const queries = [query, ...buildFallbackQueries(query)];
  let lastError: unknown = null;

  for (const searchQuery of [...new Set(queries.map(clean).filter(Boolean))]) {
    try {
      const params = new URLSearchParams({
        db: "healthTopics",
        term: searchQuery,
        retmax: String(limit),
        rettype: "brief",
        tool: "ai_medical_research_assistant",
      });

      const response = await fetchWithTimeout(
        "https://wsearch.nlm.nih.gov/ws/query?" + params,
        {},
        8000,
      );

      if (!response.ok) {
        throw new Error("MedlinePlus search returned " + response.status);
      }

      const xml = await response.text();
      const docs = [...xml.matchAll(/<document[^>]*>([\s\S]*?)<\/document>/g)].slice(0, limit);

      const results = docs
        .map((match) => {
          const block = match[1] ?? "";
          const rawUrl = match[0].match(/<document[^>]*\burl="([^"]+)"/)?.[1] ?? "";

          const title = cleanMarkup(
            block.match(/<content name="title">([\s\S]*?)<\/content>/)?.[1] ??
              "MedlinePlus Health Topic",
          );

          const fullSummary = block.match(/<content name="FullSummary">([\s\S]*?)<\/content>/)?.[1];

          const shortSnippet = block.match(/<content name="snippet">([\s\S]*?)<\/content>/)?.[1];

          const snippet = stripHtml(
            decodeHtml(
              clean(
                fullSummary ??
                  shortSnippet ??
                  "Trusted health information from the U.S. National Library of Medicine.",
              ),
            ),
          );

          return {
            title,
            organization: "MedlinePlus / U.S. National Library of Medicine",
            description: snippet.slice(0, 900),
            url: normalizeTrustedUrl(rawUrl, "medlineplus"),
            category: "guidance" as const,
          };
        })
        .filter((source) => Boolean(source.url) && scoreSource(source, query) > 0);

      if (results.length > 0) {
        if (searchQuery !== query) {
          console.info(
            `MedlinePlus fallback query matched ${results.length} source(s): ${searchQuery}`,
          );
        }
        return results;
      }
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError) {
    throw lastError;
  }

  return [];
}

async function getWhoTopics(query: string, limit = 6): Promise<TrustedSource[]> {
  const response = await fetchWithTimeout(
    "https://www.who.int/api/multimedias/healthtopics",
    {},
    8000,
  );

  if (!response.ok) {
    throw new Error("WHO health topics returned " + response.status);
  }

  const payload = (await response.json()) as {
    value?: Array<{
      Title?: string;
      Summary?: string;
      UrlName?: string;
      ItemDefaultUrl?: string;
      ExternalURL?: string;
    }>;
  };

  const all = (payload.value ?? [])
    .map((item) => {
      const title = clean(item.Title ?? "WHO Health Topic");
      const urlCandidates = [
        item.ItemDefaultUrl,
        item.ExternalURL,
        item.UrlName
          ? item.UrlName.startsWith("/")
            ? item.UrlName
            : `/health-topics/${encodeURIComponent(item.UrlName)}`
          : "",
      ];
      const url =
        urlCandidates
          .map((candidate) => normalizeTrustedUrl(candidate ?? "", "who"))
          .find(Boolean) ?? "";

      return {
        title,
        organization: "World Health Organization",
        description: stripHtml(
          decodeHtml(item.Summary ?? "Official WHO health-topic information."),
        ).slice(0, 900),
        url,
        category: "guidance" as const,
      };
    })
    .filter((source) => Boolean(source.url));

  return deduplicateAndRank(all, query, limit);
}

function scoreSource(source: TrustedSource, query: string): number {
  const normalizedQuery = query.toLowerCase();
  const isDiabetesQuery =
    /\b(diabetes|diabetic|hba1c|a1c|glycated hemoglobin|blood glucose|blood sugar|hyperglycemia|prediabetes)\b/.test(
      normalizedQuery,
    );
  const terms = isDiabetesQuery
    ? ["diabetes"]
    : [
        ...new Set(
          normalizedQuery
            .split(/\W+/)
            .filter((term) => term.length > 2 && !SEARCH_STOP_WORDS.has(term)),
        ),
      ];
  if (terms.length === 0) return 0;

  const title = source.title.toLowerCase();
  const haystack = (source.title + " " + source.description).toLowerCase();
  const titleHits = terms.filter((term) => title.includes(term)).length;
  const totalHits = terms.filter((term) => haystack.includes(term)).length;
  const minimumHits = terms.length <= 3 ? 1 : 2;
  const coverage = totalHits / terms.length;

  // Exclude incidental matches and generic health vocabulary. For longer
  // queries, at least two distinct topic terms must match.
  if (totalHits < minimumHits || (titleHits === 0 && totalHits < 2) || coverage < 0.2) {
    return 0;
  }

  return Math.round(coverage * 100 + titleHits * 10);
}

function deduplicateAndRank(sources: TrustedSource[], query: string, limit = 6): TrustedSource[] {
  const seen = new Set<string>();

  return sources
    .filter((source) => {
      if (!source.url || seen.has(source.url)) return false;
      seen.add(source.url);
      return true;
    })
    .filter((source) => scoreSource(source, query) > 0)
    .sort((a, b) => scoreSource(b, query) - scoreSource(a, query))
    .slice(0, limit);
}

export async function searchTrustedSources(question: string, limit = 6): Promise<TrustedSource[]> {
  const results: TrustedSource[] = [];

  const [medlineResult, whoResult] = await Promise.allSettled([
    searchMedlinePlus(question, Math.min(4, limit)),
    getWhoTopics(question, Math.max(2, limit)),
  ]);

  if (medlineResult.status === "fulfilled") {
    results.push(...medlineResult.value);
    console.info("MedlinePlus returned " + medlineResult.value.length + " trusted source(s).");
  } else {
    console.warn("MedlinePlus retrieval unavailable.", medlineResult.reason);
  }

  if (whoResult.status === "fulfilled") {
    results.push(...whoResult.value);
    console.info("WHO returned " + whoResult.value.length + " trusted source(s).");
  } else {
    console.warn("WHO retrieval unavailable.", whoResult.reason);
  }

  const ranked = deduplicateAndRank(results, question, limit);
  console.info("Trusted-source retrieval returned " + ranked.length + " guidance source(s) total.");

  return ranked;
}

type SupabaseConfig = { url: string; secretKey: string };

let warnedInvalidSupabaseUrl = false;

function redactUrlCredentials(value: string): string {
  return value.replace(/(postgres(?:ql)?|https?):\/\/[^\s]+@[^\s]+/gi, "[redacted-url]");
}

function isValidSupabaseHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    if (parsed.username || parsed.password) return false;
    return Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function getConfig(): SupabaseConfig | null {
  const url =
    process.env["SUPABASE_URL"]?.trim() || process.env["NEXT_PUBLIC_SUPABASE_URL"]?.trim();
  const secretKey =
    process.env["SUPABASE_SECRET_KEY"]?.trim() || process.env["SUPABASE_SERVICE_ROLE_KEY"]?.trim();
  if (!url || !secretKey) return null;
  if (!isValidSupabaseHttpUrl(url)) {
    if (!warnedInvalidSupabaseUrl) {
      warnedInvalidSupabaseUrl = true;
      console.warn(
        "SUPABASE_URL must be an http(s) Supabase project URL (not a database connection string with credentials); RAG database features are disabled until updated.",
      );
    }
    return null;
  }
  return { url: url.replace(/\/$/, ""), secretKey };
}

export function isRagDatabaseConfigured(): boolean {
  return getConfig() !== null;
}

async function request(path: string, init: RequestInit = {}): Promise<Response> {
  const config = getConfig();
  if (!config) throw new Error("Supabase RAG database is not configured.");
  const headers = new Headers(init.headers);
  headers.set("apikey", config.secretKey);
  headers.set("Authorization", "Bearer " + config.secretKey);
  headers.set("Content-Type", "application/json");
  try {
    return await fetch(config.url + "/rest/v1/" + path, { ...init, headers });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error("Supabase RAG request failed: " + redactUrlCredentials(detail));
  }
}

export type MedicalDocument = {
  id: number;
  source_url: string;
  content_hash: string;
};

export async function getMedicalDocumentByUrl(sourceUrl: string): Promise<MedicalDocument | null> {
  const params = new URLSearchParams({
    select: "id,source_url,content_hash",
    source_url: "eq." + sourceUrl,
    limit: "1",
  });
  const response = await request("medical_documents?" + params);
  if (!response.ok)
    throw new Error(
      "Supabase document lookup returned " +
        response.status +
        ": " +
        (await response.text().catch(() => "")),
    );
  const rows = (await response.json()) as MedicalDocument[];
  return rows[0] ?? null;
}

export async function deleteMedicalChunks(documentId: number): Promise<void> {
  const params = new URLSearchParams({ document_id: "eq." + documentId });
  const response = await request("medical_chunks?" + params, { method: "DELETE" });
  if (!response.ok)
    throw new Error(
      "Supabase chunk cleanup returned " +
        response.status +
        ": " +
        (await response.text().catch(() => "")),
    );
}

export async function upsertMedicalDocument(row: {
  source_url: string;
  source_type: "pubmed" | "guidance";
  organization: string;
  title: string;
  description: string;
  publication_year?: string;
  study_type?: string;
  content_hash: string;
}): Promise<{ id: number }> {
  const response = await request("medical_documents?on_conflict=source_url", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify(row),
  });
  if (!response.ok)
    throw new Error(
      "Supabase document upsert returned " +
        response.status +
        ": " +
        (await response.text().catch(() => "")),
    );
  const rows = (await response.json()) as Array<{ id: number }>;
  if (!rows[0]?.id) throw new Error("Supabase document upsert returned no id.");
  return rows[0];
}

export async function upsertMedicalChunk(row: {
  document_id: number;
  chunk_index: number;
  content: string;
  embedding: number[];
}): Promise<void> {
  const response = await request("medical_chunks?on_conflict=document_id%2Cchunk_index", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(row),
  });
  if (!response.ok)
    throw new Error(
      "Supabase chunk upsert returned " +
        response.status +
        ": " +
        (await response.text().catch(() => "")),
    );
}

export type RagMatch = {
  id: number;
  document_id: number;
  chunk_index?: number;
  content: string;
  similarity: number;
  source_url: string;
  source_type: "pubmed" | "guidance";
  organization: string;
  title: string;
  publication_year?: string;
  study_type?: string;
};

export type RagRpcFilters = {
  sourceType?: "pubmed" | "guidance";
  organization?: string;
  yearFrom?: string;
  yearTo?: string;
};

export async function matchMedicalChunks(
  embedding: number[],
  threshold = 0.55,
  count = 8,
): Promise<RagMatch[]> {
  const response = await request("rpc/match_medical_chunks", {
    method: "POST",
    body: JSON.stringify({
      query_embedding: embedding,
      match_threshold: threshold,
      match_count: count,
    }),
  });
  if (!response.ok)
    throw new Error(
      "Supabase vector search returned " +
        response.status +
        ": " +
        (await response.text().catch(() => "")),
    );
  return (await response.json()) as RagMatch[];
}

export async function matchMedicalChunksV2(
  embedding: number[],
  threshold = 0.45,
  count = 12,
  filters: RagRpcFilters = {},
): Promise<RagMatch[]> {
  const response = await request("rpc/match_medical_chunks_v2", {
    method: "POST",
    body: JSON.stringify({
      query_embedding: embedding,
      match_threshold: threshold,
      match_count: count,
      filter_source_type: filters.sourceType ?? null,
      filter_organization: filters.organization ?? null,
      filter_year_from: filters.yearFrom ?? null,
      filter_year_to: filters.yearTo ?? null,
    }),
  });
  if (response.status === 404) {
    return matchMedicalChunks(embedding, threshold, Math.min(count, 20));
  }
  if (!response.ok) {
    return matchMedicalChunks(embedding, threshold, Math.min(count, 20));
  }
  return (await response.json()) as RagMatch[];
}

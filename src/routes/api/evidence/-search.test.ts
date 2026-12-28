import { beforeEach, describe, expect, it, vi } from "vitest";
import { Route } from "./search";

const {
  searchPubMedMock,
  searchTrustedSourcesMock,
  retrieveRagEvidenceDetailedMock,
  isRagDatabaseConfiguredMock,
} = vi.hoisted(() => ({
  searchPubMedMock: vi.fn(),
  searchTrustedSourcesMock: vi.fn(),
  retrieveRagEvidenceDetailedMock: vi.fn(),
  isRagDatabaseConfiguredMock: vi.fn(),
}));

vi.mock("@/lib/pubmed.server", () => ({ searchPubMed: searchPubMedMock }));
vi.mock("@/lib/trusted-sources.server", () => ({
  searchTrustedSources: searchTrustedSourcesMock,
}));
vi.mock("@/lib/rag/index.server", () => ({
  retrieveRagEvidenceDetailed: retrieveRagEvidenceDetailedMock,
}));
vi.mock("@/lib/rag/supabase.server", () => ({
  isRagDatabaseConfigured: isRagDatabaseConfiguredMock,
}));

type PostHandler = (context: { request: Request }) => Promise<Response>;

function getPostHandler(): PostHandler {
  const server = Route.options.server as unknown as {
    handlers: { POST: PostHandler };
  };
  return server.handlers.POST;
}

function makeRequest(body: string): Request {
  return new Request("https://example.test/api/evidence/search", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
}

describe("POST /api/evidence/search contract", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isRagDatabaseConfiguredMock.mockReturnValue(false);
    searchPubMedMock.mockResolvedValue([]);
    searchTrustedSourcesMock.mockResolvedValue([]);
    retrieveRagEvidenceDetailedMock.mockResolvedValue(null);
  });

  it("rejects malformed JSON and query lengths outside the 3–500 boundary", async () => {
    const malformed = await getPostHandler()({ request: makeRequest("{invalid") });
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toMatchObject({ error: "Invalid JSON request body." });

    for (const query of ["ab", "x".repeat(501)]) {
      const response = await getPostHandler()({
        request: makeRequest(JSON.stringify({ query })),
      });
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        error: "Search query must be between 3 and 500 characters.",
      });
    }

    expect(searchPubMedMock).not.toHaveBeenCalled();
    expect(searchTrustedSourcesMock).not.toHaveBeenCalled();
  });

  it("normalizes query whitespace and clamps the requested source limit", async () => {
    searchPubMedMock.mockResolvedValue([
      {
        pmid: "123456",
        title: "Clinical trial evidence",
        journal: "Synthetic Journal",
        publicationDate: "2024",
        studyType: "Randomized controlled trial",
        url: "https://pubmed.ncbi.nlm.nih.gov/123456/",
        abstract: "Synthetic abstract for contract testing.",
      },
    ]);

    const response = await getPostHandler()({
      request: makeRequest(
        JSON.stringify({ query: "  clinical   trial  ", sourceType: "pubmed", limit: 99 }),
      ),
    });
    const payload = (await response.json()) as {
      query: string;
      sources: Array<{ title: string; url: string }>;
      studies: Array<{ evidenceId: string; extractionBasis: string; extractionStatus: string }>;
      studyTitles: Record<string, string>;
      directionalDisagreements: unknown[];
      status: { pubmed: string; trusted: string; rag: string };
    };

    expect(response.status).toBe(200);
    expect(payload.query).toBe("clinical trial");
    expect(payload.sources).toHaveLength(1);
    expect(payload.studies).toHaveLength(1);
    expect(payload.studies[0]).toMatchObject({
      evidenceId: "pmid:123456",
      extractionBasis: "abstract",
      extractionStatus: "partial",
    });
    expect(payload.studyTitles["pmid:123456"]).toBe("Clinical trial evidence");
    expect(payload.directionalDisagreements).toEqual([]);
    expect(payload.sources[0]).toMatchObject({
      title: "Clinical trial evidence",
      url: "https://pubmed.ncbi.nlm.nih.gov/123456/",
    });
    expect(payload.status).toEqual({
      pubmed: "ok",
      trusted: "skipped",
      rag: "not_configured",
    });
    expect(searchPubMedMock).toHaveBeenCalledWith("clinical trial", 12);
    expect(searchTrustedSourcesMock).not.toHaveBeenCalled();
  });

  it("reports a failed upstream source without fabricating evidence", async () => {
    searchPubMedMock.mockRejectedValue(new Error("Synthetic PubMed outage"));
    searchTrustedSourcesMock.mockResolvedValue([
      {
        organization: "Synthetic Health Agency",
        title: "Evidence-based health guidance",
        description: "Synthetic guidance used only for API contract testing.",
        url: "https://health.example.test/guidance",
      },
    ]);

    const response = await getPostHandler()({
      request: makeRequest(JSON.stringify({ query: "clinical evidence", sourceType: "all" })),
    });
    const payload = (await response.json()) as {
      sources: Array<{ title: string; url: string }>;
      status: { pubmed: string; trusted: string; rag: string };
      warnings: string[];
    };

    expect(response.status).toBe(200);
    expect(payload.status).toEqual({
      pubmed: "unavailable",
      trusted: "ok",
      rag: "not_configured",
    });
    expect(payload.warnings).toContain("PubMed retrieval is temporarily unavailable.");
    expect(payload.sources).toEqual([
      expect.objectContaining({
        title: "Evidence-based health guidance",
        url: "https://health.example.test/guidance",
      }),
    ]);
    expect(payload.sources.some((source) => source.title.includes("Synthetic PubMed outage"))).toBe(
      false,
    );
  });
});

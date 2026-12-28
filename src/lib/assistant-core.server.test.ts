import { beforeEach, describe, expect, it, vi } from "vitest";
import { runAssistantPipeline } from "./assistant-core.server";

const {
  getOptionalProvidersMock,
  searchPubMedMock,
  searchTrustedSourcesMock,
  indexRetrievedEvidenceMock,
  retrieveRagEvidenceDetailedMock,
  isRagDatabaseConfiguredMock,
} = vi.hoisted(() => ({
  getOptionalProvidersMock: vi.fn(),
  searchPubMedMock: vi.fn(),
  searchTrustedSourcesMock: vi.fn(),
  indexRetrievedEvidenceMock: vi.fn(),
  retrieveRagEvidenceDetailedMock: vi.fn(),
  isRagDatabaseConfiguredMock: vi.fn(),
}));

vi.mock("@/lib/ai/providers.server", () => ({
  getOptionalProviders: getOptionalProvidersMock,
}));
vi.mock("@/lib/pubmed.server", () => ({ searchPubMed: searchPubMedMock }));
vi.mock("@/lib/evidence/europe-pmc.server", () => ({
  searchEuropePmc: vi.fn().mockResolvedValue([]),
}));
vi.mock("@/lib/trusted-sources.server", () => ({
  searchTrustedSources: searchTrustedSourcesMock,
}));
vi.mock("@/lib/rag/index.server", () => ({
  indexRetrievedEvidence: indexRetrievedEvidenceMock,
  retrieveRagEvidenceDetailed: retrieveRagEvidenceDetailedMock,
}));
vi.mock("@/lib/rag/supabase.server", () => ({
  isRagDatabaseConfigured: isRagDatabaseConfiguredMock,
}));

const validAnswer = {
  topic: "Hypertension research",
  summary: "A synthetic abstract about hypertension research.",
  keyInformation: ["Finding from the retrieved research."],
  considerations: ["Interpret findings in context."],
  whenToSeekCare: [],
  sources: [
    {
      title: "Model-invented citation",
      organization: "Unverified",
      description: "This source was not retrieved.",
      url: "https://example.invalid/model-source",
    },
  ],
};

describe("assistant core integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    searchPubMedMock.mockResolvedValue([
      {
        pmid: "123456",
        title: "Hypertension research trial",
        journal: "Synthetic Journal",
        publicationDate: "2024",
        abstract: "A synthetic abstract about hypertension research.",
        url: "https://pubmed.ncbi.nlm.nih.gov/123456/",
        studyType: "Randomized Controlled Trial",
      },
    ]);
    searchTrustedSourcesMock.mockResolvedValue([
      {
        title: "Hypertension health guidance",
        organization: "World Health Organization",
        description: "Synthetic authoritative health guidance.",
        url: "https://www.who.int/health-topics/hypertension",
        category: "guidance",
      },
    ]);
    isRagDatabaseConfiguredMock.mockReturnValue(false);
    retrieveRagEvidenceDetailedMock.mockResolvedValue({ matches: [] });
    getOptionalProvidersMock.mockReturnValue([
      { label: "Test AI provider", generate: vi.fn().mockResolvedValue(validAnswer) },
    ]);
  });

  it("completes retrieval, structured generation, source grounding, and completion event", async () => {
    const events: Array<{ type: string }> = [];
    const result = await runAssistantPipeline({
      question: "What does research say about hypertension?",
      onEvent: (event) => events.push({ type: event.type }),
    });

    expect(result.meta.routeCategory).toBe("research");
    expect(result.meta.responseMode).toBe("live_ai");
    expect(result.meta.retrieval).toMatchObject({
      pubmedCount: 1,
      trustedCount: 1,
      ragCount: 0,
      ragConfigured: false,
      ragStatus: "not_configured",
    });
    expect(result.sources.map((source) => source.url)).toEqual([
      "https://pubmed.ncbi.nlm.nih.gov/123456/",
      "https://www.who.int/health-topics/hypertension",
    ]);
    expect(result.sources.some((source) => source.title === "Model-invented citation")).toBe(false);
    expect(result.meta.claimAudit).toMatchObject({
      status: "completed",
      totalClaims: 3,
      verifiedClaims: 1,
    });
    expect(result.meta.claimAudit?.claims[0]?.evidence[0]?.sourceUrl).toBe(
      "https://pubmed.ncbi.nlm.nih.gov/123456/",
    );
    expect(events).toContainEqual({ type: "complete" });
    expect(indexRetrievedEvidenceMock).not.toHaveBeenCalled();
  });

  it("uses an explicitly labelled offline fallback when no AI provider is configured", async () => {
    getOptionalProvidersMock.mockReturnValue([]);

    const result = await runAssistantPipeline({
      question: "Explain an uncommon biomedical condition",
    });

    expect(result.meta.responseMode).toBe("offline_fallback");
    expect(result.meta.providerLabel).toBe("Curated offline reference");
    expect(result.summary).toContain("Live AI generation is temporarily unavailable");
    expect(result.meta.generationIssue).toBe("provider_not_configured");
    expect(result.sources).toEqual([]);
  });

  it("keeps topic-specific citations and follow-ups in a diabetes offline fallback", async () => {
    getOptionalProvidersMock.mockReturnValue([]);
    searchPubMedMock.mockResolvedValue([
      {
        pmid: "987654",
        title: "Diabetes mellitus diagnosis and management",
        journal: "Synthetic Diabetes Research Journal",
        publicationDate: "2024",
        abstract:
          "Diabetes diagnosis uses HbA1c and fasting plasma glucose criteria. Diabetes management includes individualised glucose-lowering treatment and monitoring.",
        url: "https://pubmed.ncbi.nlm.nih.gov/987654/",
        studyType: "Clinical Study",
      },
    ]);

    const result = await runAssistantPipeline({
      question:
        "Explain diabetes mellitus diagnosis and management, including HbA1c and fasting glucose criteria.",
    });

    expect(result.topic).toBe("Diabetes Mellitus Diagnosis and Management");
    expect(result.summary).toContain("persistent hyperglycaemia");
    expect(result.sources.length).toBeGreaterThanOrEqual(4);
    expect(
      result.sources.some((source) => source.url === "https://pubmed.ncbi.nlm.nih.gov/987654/"),
    ).toBe(true);
    expect(
      result.sources.some(
        (source) =>
          source.url ===
          "https://www.niddk.nih.gov/health-information/diabetes/overview/tests-diagnosis",
      ),
    ).toBe(true);
    expect(result.sources.map((source) => source.url)).not.toContain(
      "https://pubmed.ncbi.nlm.nih.gov/",
    );
    expect(result.sources.map((source) => source.url)).not.toContain(
      "https://www.cochranelibrary.com/",
    );
    expect(result.sources.map((source) => source.url)).not.toContain(
      "https://www.who.int/health-topics",
    );
    expect(result.meta.followUpSuggestions.join(" ")).toContain(
      "Diabetes Mellitus Diagnosis and Management",
    );
  });

  it("bypasses generative AI for urgent queries and returns deterministic emergency guidance", async () => {
    const result = await runAssistantPipeline({
      question: "I have severe chest pain and difficulty breathing",
    });

    expect(result.meta.routeCategory).toBe("urgent-safety");
    expect(result.meta.responseMode).toBe("offline_fallback");
    expect(result.meta.providerLabel).toBe("Deterministic safety guidance");
    expect(result.summary).toContain("contact local emergency services");
    expect(getOptionalProvidersMock).not.toHaveBeenCalled();
    expect(searchPubMedMock).not.toHaveBeenCalled();
  });

  it("adds non-optional medication safety boundaries to generated answers", async () => {
    const result = await runAssistantPipeline({
      question: "What are common side effects of this medication?",
    });

    expect(result.meta.routeCategory).toBe("medication");
    expect(result.considerations.join(" ")).toContain("Do not start, stop, skip, or change");
    expect(result.whenToSeekCare?.join(" ")).toContain("suspected overdose");
  });
});

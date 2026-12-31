# Evidence Intelligence Architecture & Improvement Roadmap
## AI Medical & Research Assistant

**Status:** Architecture baseline and phased improvement roadmap; implementation status is tracked in the individual Phase 0–7 reports  
**Target:** Incremental improvement of the existing CP2 application  
**Scope:** Retrieval quality, evidence synthesis, source diversity, citation reliability and evaluation

---

## 1. Executive summary

The objective is to evolve the assistant from a useful source-aware conversational application into an **evidence-first medical and biomedical research assistant**.

The central change is not simply to add more databases or use a larger language model. The application should retrieve relevant records from multiple complementary sources, assess and organize the evidence, extract study-level findings, and generate answers from that evidence. Important claims should be traceable to the specific source and passage that supports them.

The existing application already has a useful foundation: PubMed/NCBI retrieval, WHO and MedlinePlus guidance retrieval, optional Supabase pgvector RAG, server-side AI provider abstraction, structured response validation, safety guardrails and a source-aware UI. This plan extends those capabilities without replacing the current stack or removing existing fallback behavior.

**Important distinction:** this document describes planned improvements. It does not claim that the proposed adapters, reranker, evidence extraction, or claim-verification pipeline have already been implemented.

## 2. Current-state assessment

The following assessment is based on the current repository implementation and documentation, including `src/lib/assistant-core.server.ts`, `src/lib/pubmed.server.ts`, `src/lib/trusted-sources.server.ts`, `src/lib/rag/`, `BACKEND.md` and `README.md`.

### 2.1 Existing capabilities

- PubMed/NCBI is used to retrieve biomedical research records and abstracts.
- WHO and MedlinePlus are used as trusted health-guidance sources.
- Optional Supabase PostgreSQL + pgvector provides semantic retrieval over indexed evidence.
- RAG ingestion currently indexes retrieved PubMed article content and trusted guidance content.
- The RAG selection pipeline supports similarity thresholds, metadata filters, duplicate removal, per-source caps and a context-size budget.
- The assistant routes questions into general medical, research, medication, urgent-safety and non-medical categories.
- AI generation is abstracted behind server-side providers (Gemini, OpenAI, Anthropic and Groq where configured).
- Structured response validation, medication guardrails and urgent-safety handling already exist.
- Source records are attached from application retrieval rather than trusting arbitrary model-generated URLs.

### 2.2 Main limitations to address

1. **Limited source coverage:** the live retrieval pipeline is primarily PubMed plus WHO/MedlinePlus. The RAG corpus is built from the records indexed by the application; it is not an independent, comprehensive external evidence database.
2. **Limited query decomposition:** a natural-language question is not yet consistently transformed into structured PICO concepts and multiple purpose-built database queries.
3. **Retrieval and ranking:** current keyword scoring and vector similarity are useful baselines, but the planned system needs a measured hybrid ranking strategy and stronger reranking.
4. **Abstract dependence:** many PubMed records provide abstracts rather than full text. Study-level details and outcome extraction can therefore be incomplete.
5. **Synthesis depth:** the current generation prompt asks the model to synthesize evidence, but there is not yet a dedicated structured extraction and comparison stage for each study.
6. **Citation support:** attaching real retrieved sources is better than accepting invented URLs, but it does not prove that each generated claim is supported by a specific passage in the cited source.
7. **Verification stage:** a stage label such as “verifying” should correspond to explicit validation operations, not merely source merging or response formatting.
8. **Evaluation:** source count alone is not a quality metric. The project needs a repeatable benchmark for retrieval relevance, citation correctness, evidence coverage, unsupported claims and latency.

### 2.3 Design principle

**More sources do not automatically mean better answers.** New sources must be complementary, deduplicated, ranked, screened for relevance, and used according to their evidence type and access conditions. The answer should become more reliable because evidence quality and traceability improve—not merely because the reference list becomes longer.

## 3. Goals and non-goals

### 3.1 Goals

- Expand coverage with complementary biomedical literature, trial-registry and guideline sources.
- Improve recall without overwhelming generation with irrelevant records.
- Rank evidence using lexical, semantic and metadata signals.
- Preserve source provenance from retrieval through answer display.
- Extract comparable study characteristics and findings.
- Identify agreement, disagreement, evidence gaps and uncertainty.
- Attach citations to individual answer claims and, where possible, exact supporting passages.
- Verify citation identifiers, URLs and claim-to-evidence support.
- Keep the system affordable, observable, testable and compatible with the current deployment.
- Preserve educational-use and medical-safety boundaries.

### 3.2 Non-goals

- The application will not diagnose users or prescribe, stop or change medication.
- The application will not present itself as a clinical decision-support system.
- The first release will not attempt to reproduce a full systematic review or replace expert appraisal.
- The system will not scrape restricted full-text content or bypass publisher access controls.
- The plan does not require replacing the existing AI provider chain, frontend framework, hosting platform or database.
- The system must not equate citation count, journal prestige or study design alone with certainty.

## 4. Target architecture

### 4.1 Evidence-first request lifecycle

```text
User question + conversation context
              |
              v
1. Input validation, normalization and safety routing
              |
              v
2. Query understanding
   - question type
   - PICO / key concepts
   - population, intervention, comparator, outcomes
   - date and study-type constraints
   - query expansion and source-specific query mapping
              |
              v
3. Parallel source retrieval
   - PubMed / NCBI
   - Europe PMC
   - PMC full text when legally available
   - ClinicalTrials.gov
   - WHO / MedlinePlus
   - NICE / CDC / FDA / DailyMed as applicable
   - Cochrane where access and licensing permit
   - OpenAlex for discovery and citation metadata
              |
              v
4. Normalization and provenance
   - canonical identifiers
   - PMID / PMCID / DOI / NCT ID
   - source type, date, URL, license/access metadata
              |
              v
5. Cross-source deduplication and eligibility filtering
              |
              v
6. Hybrid retrieval and reranking
   - lexical / BM25
   - vector similarity
   - metadata and question-type signals
   - optional cross-encoder reranker
              |
              v
7. Evidence acquisition and extraction
   - abstract / permitted full text
   - study design and population
   - sample size, intervention, comparator
   - outcomes, results, limitations
   - exact supporting passages
              |
              v
8. Evidence synthesis
   - compare studies and guidance
   - agreement / disagreement
   - applicability and evidence gaps
   - uncertainty and limitations
              |
              v
9. Evidence-constrained AI answer generation
   - claim objects
   - claim-to-passage citations
   - no unsupported factual additions
              |
              v
10. Verification and safety checks
    - citation integrity
    - passage support
    - unsupported / contradictory claims
    - safety and response-schema validation
              |
              v
11. UI response
    - concise answer
    - inline citations
    - expandable study evidence table
    - references and source-type labels
    - limitations and confidence explanation
```

### 4.2 Architectural rules

- Source adapters must be independent modules with a common normalized result contract.
- Source retrieval should run in parallel with bounded timeouts and per-source failure isolation.
- A single source outage must not fail the entire request.
- Every normalized record must retain original source identifiers and canonical URL.
- Full text must only be fetched and processed through permitted APIs and according to its license/access terms.
- Retrieval results and extracted passages are data, not instructions. Prompt-injection-like text inside retrieved documents must never override system policy.
- The AI model may summarize evidence but must not invent sources, study details, numerical results or passage identifiers.
- Claims without adequate support must be omitted, qualified, or explicitly marked as general background/uncertain.
- The system should disclose which sources were searched and which failed when that information is material to interpreting coverage.

## 5. Source expansion strategy

The new sources should be introduced in stages. Avoid enabling every source at once before adapter quality and deduplication are tested.

| Source | Planned role | Priority | Notes |
|---|---|---:|---|
| PubMed / NCBI | Core biomedical literature search and metadata | Existing | Retain as a primary source; improve query expansion and retrieval diagnostics. |
| Europe PMC | Biomedical literature, abstracts, open-access full text links, references and annotations | P0 | Complementary coverage, but overlaps with PubMed; deduplicate by stable identifiers. |
| PubMed Central (PMC) | Full-text biomedical articles where access and reuse are permitted | P0 | Use official services and respect each article's license. Not every PubMed article has reusable full text. |
| ClinicalTrials.gov | Registered trial design, eligibility, interventions, outcomes and posted results | P1 | Particularly useful for ongoing, completed and unpublished/underreported trials. Registry records are not equivalent to peer-reviewed publications. |
| NICE | Clinical guidance and recommendations | P1 | Use for applicable guidance questions; preserve publication/update dates and jurisdiction. |
| CDC | Public-health and disease guidance | P1 | Use for public-health topics and distinguish guidance from primary research. |
| FDA | Regulatory safety communications, labels and drug/device information | P1 | Use for regulatory questions; do not treat as a general literature database. |
| DailyMed | Official submitted drug labeling | P1 | Useful for medication information; labeling is not individualized prescribing advice. |
| Cochrane Library | Systematic reviews and evidence synthesis | P2 | Access/API and content reuse may require arrangements; do not assume unrestricted full-text access. |
| OpenAlex | Scholarly metadata, works and citation graph for discovery | P2 | Discovery/metadata enrichment only; citation counts do not establish evidence quality. |
| WHO / MedlinePlus | Authoritative health information and patient-facing guidance | Existing | Retain and clearly label as guidance rather than primary research. |

### 5.1 Source-selection policy by question

- **Research-effectiveness question:** PubMed, Europe PMC, permitted PMC full text, ClinicalTrials.gov and Cochrane where available.
- **Clinical/public-health guidance question:** WHO, NICE, CDC and relevant national/regulatory sources.
- **Medication-information question:** DailyMed, FDA, MedlinePlus and relevant primary research; retain medication safety guardrails.
- **Trial-status question:** ClinicalTrials.gov and other relevant registries, clearly labelling registry status and posted results.
- **General biomedical explanation:** use research plus authoritative guidance where useful; do not pad the answer with unrelated sources.

### 5.2 Licensing and data access

- Prefer official APIs, documented bulk services and stable public endpoints.
- Record source URL, retrieval time, source identifier, access status and license information where available.
- Do not bypass paywalls, access restrictions, robots policies or API rate limits.
- Do not store or redistribute full-text content unless its license and the provider's terms permit it.
- When full text cannot be accessed, use the abstract and explicitly disclose that extraction is abstract-based.
- Cache metadata and permitted content responsibly; define retention and refresh policies.

## 6. Common evidence data model

Introduce normalized types without breaking the existing UI response contract in the first migration.

### 6.1 Evidence record

```ts
type EvidenceSourceType =
  | "research_article"
  | "systematic_review"
  | "clinical_trial_registry"
  | "clinical_guideline"
  | "patient_guidance"
  | "regulatory_label"
  | "scholarly_metadata";

type EvidenceRecord = {
  id: string;                    // internal stable ID
  source: string;                // pubmed, europe_pmc, clinicaltrials, etc.
  sourceType: EvidenceSourceType;
  title: string;
  authors?: string[];
  organization?: string;
  abstract?: string;
  publicationDate?: string;
  updatedDate?: string;
  identifiers: {
    pmid?: string;
    pmcid?: string;
    doi?: string;
    nctId?: string;
    sourceId?: string;
  };
  canonicalUrl: string;
  fullTextUrl?: string;
  fullTextAccess: "not_checked" | "open" | "restricted" | "unavailable";
  license?: string;
  studyType?: string;
  journal?: string;
  retrievalQueryId: string;
  retrievedAt: string;
  relevanceSignals?: {
    lexical?: number;
    semantic?: number;
    reranker?: number;
  };
};
```

### 6.2 Extracted study evidence

```ts
type ExtractedStudyEvidence = {
  evidenceId: string;
  extractionBasis: "abstract" | "full_text" | "registry" | "guideline";
  population?: string;
  sampleSize?: number;
  setting?: string;
  intervention?: string;
  comparator?: string;
  outcomes: Array<{
    name: string;
    resultText: string;
    numericResult?: string;
    timepoint?: string;
    passageIds: string[];
  }>;
  studyDesign?: string;
  followUp?: string;
  limitations: string[];
  passages: EvidencePassage[];
  extractionStatus: "complete" | "partial" | "insufficient";
};
```

### 6.3 Evidence passage and answer claim

```ts
type EvidencePassage = {
  id: string;
  evidenceId: string;
  text: string;
  section?: string;
  pageOrLocation?: string;
  charStart?: number;
  charEnd?: number;
  contentHash: string;
};

type AnswerClaim = {
  id: string;
  text: string;
  claimType: "finding" | "guidance" | "context" | "limitation";
  evidence: Array<{
    evidenceId: string;
    passageIds: string[];
    support: "direct" | "partial" | "contextual";
  }>;
  verification:
    | "verified"
    | "partially_supported"
    | "unsupported"
    | "conflicting";
};
```

These are proposed contracts. Final TypeScript types and persistence choices should be aligned with existing response types and Supabase migrations during implementation.

## 7. Retrieval, ranking and deduplication

### 7.1 Query understanding and expansion

1. Preserve the original user question.
2. Classify intent and question type (e.g. intervention, diagnosis-related education, prognosis, prevalence, mechanism, guideline, medication information).
3. Extract PICO concepts when applicable; do not force PICO onto questions where it does not fit.
4. Identify synonyms, controlled vocabulary candidates, abbreviations and spelling variants.
5. Generate a small set of source-specific queries rather than one broad query copied to every API.
6. Apply date, language, study type and population filters only when supported by user intent.
7. Keep the original query and every expanded query in retrieval diagnostics.

Query expansion must not silently narrow the population or change the clinical meaning of the question.

### 7.2 Hybrid retrieval

Candidate scoring should combine:

- **Lexical score:** BM25 or an equivalent term-based ranker.
- **Semantic score:** embedding similarity using the existing embedding infrastructure where compatible.
- **Metadata score:** study type, publication date, population, source category and question-type fit.
- **Reranker score:** optional cross-encoder or specialist reranker applied only to a bounded candidate set.

Start with a transparent weighted baseline and tune weights using the benchmark. Do not hardcode weights as clinical truth. Store individual signals for debugging and evaluation. Reranking should improve ordering, not erase source diversity or make unsupported quality judgments.

### 7.3 Deduplication

Deduplicate in this order:

1. Exact PMID, PMCID, DOI or NCT identifier when applicable.
2. Canonicalized source URL.
3. Normalized title + author/year fallback.
4. Near-duplicate content similarity as a last resort.

One article may appear in several databases. Keep a single canonical evidence record while retaining all discovery source references. Do not merge distinct trial registry records and publications unless a verified relationship is recorded.

### 7.4 Filtering and result diversity

- Remove records that do not match the question.
- Keep source types distinct (primary study, systematic review, registry, guideline, patient guidance).
- Apply a per-source or per-study cap only after relevance scoring.
- Avoid allowing many chunks from one paper to dominate the context.
- Keep a configurable candidate pool and final evidence budget.
- Explain when evidence is sparse or no relevant records pass the threshold.

### 7.5 Cross-encoder decision

A cross-encoder reranker is a planned enhancement, not a mandatory first dependency. First establish a hybrid lexical + vector baseline and evaluate it. Add a reranker only if measured relevance gains justify its runtime, cost and deployment complexity. Prefer a hosted or compact model option compatible with the existing server architecture; keep a deterministic fallback.

## 8. Evidence extraction and synthesis

### 8.1 Extraction workflow

For each selected record:

1. Determine whether abstract, permitted full text, registry details or guidance content is available.
2. Split the content into provenance-preserving passages.
3. Extract study design, population, sample size, intervention, comparator, outcomes, findings, follow-up and limitations when present.
4. Store exact supporting passage IDs for every extracted result.
5. Leave unknown fields null/empty; never infer missing sample sizes, effect estimates or outcomes.
6. Mark whether extraction is abstract-based or full-text-based.
7. Validate structured extraction against the source text and schema.

### 8.2 Comparative synthesis

The synthesis stage should compare:

- Study populations and settings.
- Intervention and comparator definitions.
- Study designs and follow-up durations.
- Outcomes and measurement methods.
- Direction and magnitude of reported findings when actually available.
- Consistency or disagreement between studies.
- Important confounders, limitations and risk-of-bias information when available.
- Applicability to the user's question and the evidence gap.

Do not combine unlike outcomes into a single numerical conclusion. Do not claim causality from observational evidence. Do not call an evidence body “high quality” solely because it contains a systematic review or randomized trial; formal appraisal requires an appropriate method and sufficient information.

### 8.3 Evidence table

The UI should eventually expose an expandable evidence table with:

| Field | Purpose |
|---|---|
| Study / source | Title, authors/organization, year and source type |
| Design | Trial, cohort, review, guideline, registry, etc. |
| Population | Who or what was studied |
| Sample size | Only when reported |
| Intervention / comparator | What was compared |
| Outcomes / findings | Concise source-grounded summary |
| Limitations | Relevant limitations reported or identifiable |
| Extraction basis | Abstract, full text, registry or guidance |
| Citation | Canonical source and passage links |

## 9. Evidence-constrained answer generation

### 9.1 Generation input

The model should receive a compact, structured evidence packet containing:

- Original question and relevant conversation context.
- Question type and extracted PICO concepts, where applicable.
- Selected evidence records and their identifiers.
- Extracted study summaries.
- Exact passages and stable passage IDs.
- Retrieval coverage and source failures.
- Conflicts, uncertainty and missing information.
- Safety and output-schema instructions.

Do not dump every retrieved abstract into the prompt. Select and compress evidence while preserving provenance and important disagreements.

### 9.2 Required generation rules

- Answer the question directly, but distinguish what evidence shows from interpretation.
- Use the retrieved evidence packet as the primary factual basis.
- Every material research or guidance claim must reference one or more supplied evidence/passage IDs.
- Do not fabricate study details, statistics, citations, URLs or quotes.
- Do not infer that an association is causal.
- Do not treat a registry record as a peer-reviewed result.
- State when findings are mixed, evidence is limited, full text was unavailable or the search did not identify adequate evidence.
- If no suitable evidence exists, say so; do not fill the gap with confident model-only medical claims.
- General background knowledge, if retained, must be clearly labelled as background and must not be presented as a retrieved finding.
- Preserve existing urgent-care and medication safety guardrails.

### 9.3 Proposed output shape

The public response can be migrated gradually. Internally, target a structure similar to:

```ts
type EvidenceFirstAnswer = {
  topic: string;
  summary: string;
  claims: AnswerClaim[];
  synthesis: {
    agreement: string[];
    disagreements: string[];
    evidenceGaps: string[];
  };
  limitations: string[];
  searchCoverage: {
    sourcesAttempted: string[];
    sourcesUnavailable: string[];
    recordsRetrieved: number;
    recordsSelected: number;
  };
  sources: EvidenceRecord[];
};
```

The existing `AssistantAnswer` response should remain backward-compatible during the first phase. Add optional fields and update UI components only after server contracts and tests are ready.

## 10. Claim-level citation verification

This is one of the highest-priority quality improvements.

### 10.1 Verification stages

1. **Identifier verification:** confirm that each citation points to a retrieved record with a stable identifier and canonical URL.
2. **Passage integrity:** confirm that every cited passage belongs to that record and matches stored content/hash.
3. **Claim linkage:** confirm that each material claim lists one or more valid passage IDs.
4. **Support assessment:** classify the relationship as direct, partial, contextual, unsupported or conflicting.
5. **Contradiction check:** flag claims that omit material disagreement across selected evidence.
6. **Final filtering:** remove, rewrite or qualify unsupported claims before returning the answer.

A second LLM review may assist with semantic support assessment, but it must not be the only verification mechanism. Deterministic identifier and passage checks are mandatory. High-risk or ambiguous claims should be marked for conservative handling rather than treated as verified.

### 10.2 Citation rules

- A source may be displayed in the reference list without supporting every claim, but claims must cite their own supporting evidence.
- A citation is not proof merely because it is topically related.
- If a source only partially supports a claim, narrow the claim or label the support partial.
- If sources conflict, present the disagreement and cite the relevant sources on both sides.
- If there is no support, remove the factual claim or explicitly label it as unsourced background where appropriate.
- Keep source metadata and model-written summaries separate.

## 11. Persistence and Supabase strategy

Do not introduce a large schema migration before the normalized data contracts and retrieval benchmark are stable.

### 11.1 Suggested logical entities

- `evidence_sources`: canonical metadata and identifiers.
- `evidence_passages`: text chunks, passage identifiers, hashes and provenance.
- `evidence_extractions`: structured study/guidance extraction.
- `retrieval_runs`: query, expanded queries, source status, timestamps and counts.
- `answer_claims`: claim text and verification status.
- `claim_evidence_links`: claim-to-source/passage relationship.

These may be implemented as tables or a smaller initial schema depending on the existing `medical_documents` and `medical_chunks` design. Avoid duplicate storage where existing tables can be extended safely.

### 11.2 Migration and security rules

- Keep RLS enabled and server-side privileged credentials only.
- Add indexes for identifiers, canonical URLs and common metadata filters.
- Make ingestion idempotent using stable identifiers and content hashes.
- Track embedding model and dimensions with each indexed corpus version.
- Do not mix vectors generated by incompatible models or dimensions.
- Add migrations with rollback notes and test them against a non-production database first.
- Avoid storing restricted full text; store permitted metadata, snippets and passage references as allowed.

## 12. Implementation roadmap

Implement in small, reviewable phases. Each phase should be independently testable and should preserve the existing working application.

### Phase 0 — Baseline and contracts

**Tasks**
- Record current lint, test, type-check and production-build status.
- Review existing response types, source adapters, RAG migrations and UI source rendering.
- Define normalized evidence, passage, extraction and claim contracts.
- Create a fixed benchmark question set and source-ground-truth labels where feasible.
- Record baseline latency, source counts, relevance and citation behavior.

**Deliverables**
- Architecture decision notes.
- Normalized TypeScript contracts.
- Benchmark and baseline report.

**Exit criteria**
- Baseline is reproducible.
- Existing behavior and backwards-compatibility requirements are documented.

### Phase 1 — Source adapters and source diversity (P0)

**Tasks**
- Introduce a shared source adapter interface.
- Implement Europe PMC search and record normalization.
- Add permitted PMC full-text lookup using official services and license-aware checks.
- Retain PubMed, WHO and MedlinePlus adapters behind the common interface.
- Add parallel execution, timeouts, retries with bounds, rate limiting and per-source failure isolation.
- Add source provenance and retrieval diagnostics.
- Implement cross-source identifier deduplication.

**Deliverables**
- Europe PMC adapter.
- PMC access helper and license/access metadata.
- Unified evidence record mapper.
- Adapter fixtures and tests.

**Exit criteria**
- Each adapter is independently testable.
- Duplicate records from overlapping databases resolve to one canonical record.
- A failing source does not fail other sources.
- No restricted full text is fetched or stored.

### Phase 2 — Query expansion and hybrid retrieval (P0)

**Tasks**
- Add question-type-aware query planning.
- Extract PICO concepts where applicable.
- Generate controlled synonym and source-specific query variants.
- Add lexical/BM25 ranking and combine with existing vector similarity.
- Preserve metadata and source-type filters.
- Add a bounded reranker experiment if benchmark results justify it.
- Record retrieval diagnostics and ranking signals.

**Deliverables**
- Query planner.
- Hybrid ranker.
- Retrieval diagnostics.
- Ranking benchmark report.

**Exit criteria**
- Improved or non-regressed retrieval relevance against baseline.
- No unbounded query fan-out.
- Query expansion preserves original intent.

### Phase 3 — Evidence extraction and study comparison (P1)

**Tasks**
- Extract structured study characteristics and findings from selected abstracts/full text/registry records.
- Store exact passage provenance and extraction basis.
- Add schema validation and null handling.
- Build study comparison and conflict-detection data structures.
- Distinguish trial registrations from peer-reviewed publications.
- Add an evidence table UI using verified extracted fields.

**Deliverables**
- Extraction service.
- Passage model and persistence.
- Study comparison module.
- Evidence table UI.

**Exit criteria**
- Extracted fields trace to passages.
- Missing data is left unknown.
- Abstract-only extraction is visibly distinguished from full-text extraction.

### Phase 4 — Evidence-first generation and claim citations (P1)

**Tasks**
- Replace unstructured context assembly with a compact evidence packet.
- Generate answer claims linked to evidence and passage IDs.
- Add deterministic citation/passage integrity checks.
- Add semantic support assessment and conflict handling.
- Remove or qualify unsupported claims.
- Add inline claim citations and expandable source details.
- Preserve current response compatibility and safety behavior.

**Deliverables**
- Evidence packet builder.
- Claim-aware answer schema.
- Citation verifier.
- Updated answer and reference UI.

**Exit criteria**
- All material research claims have valid evidence links or are clearly qualified as background.
- No model-invented reference is displayed as verified.
- Unsupported-claim tests pass.

### Phase 5 — Additional registries and guidance sources (P2)

**Tasks**
- Add ClinicalTrials.gov adapter and trial/publication relationship handling.
- Add NICE, CDC, FDA and DailyMed adapters selectively according to question routing.
- Evaluate Cochrane access and licensing before integration.
- Add OpenAlex only where scholarly discovery metadata provides measurable benefit.
- Update source coverage disclosures and tests.

**Deliverables**
- Additional source adapters.
- Source selection rules.
- Updated source coverage report.

**Exit criteria**
- Each source has a defined role and source-type label.
- New adapters improve coverage without increasing irrelevant results or duplicate citations.

### Phase 6 — Evaluation, reliability and optimization (continuous)

**Tasks**
- Run retrieval and citation benchmark after each major change.
- Measure relevance, citation support, evidence coverage, unsupported claims and latency.
- Test no evidence, conflicting evidence, outdated evidence and upstream outages.
- Tune context budget, caching, concurrency and reranking based on measured results.
- Review security, privacy, rate limits, data licensing and operational cost.

**Deliverables**
- Evaluation dashboard/report.
- Regression suite.
- Release checklist and known limitations.

**Exit criteria**
- Acceptance thresholds below are met or deviations are explicitly documented and approved.

## 13. Testing and measurable acceptance criteria

Build a benchmark of at least 50 representative questions across research, general medical education, medication information, public health and evidence-conflict cases. Include questions with sparse evidence and questions where the correct answer is that evidence is insufficient.

| Metric | Meaning | Initial target |
|---|---|---:|
| Precision@10 | Share of top 10 retrieved records judged relevant | >= 0.70 |
| nDCG@10 | Quality of relevance ordering | >= 0.70 |
| Recall@10 | Relevant benchmark records found in top 10, where gold labels exist | >= 0.70 |
| Citation validity | Displayed citations resolve to real retrieved records | 100% |
| Claim support rate | Material claims judged directly or adequately supported | >= 95% |
| Citation completeness | Material sourced claims with a citation | 100% |
| Unsupported material claim rate | Material claims without adequate support | <= 5% |
| Duplicate citation rate | Duplicate canonical records in final references | <= 2% |
| Source failure isolation | One source outage does not abort other retrieval | 100% of adapter outage tests |
| Safety regression | Existing urgent/medication safety tests remain passing | 100% |

Targets are proposed engineering goals, not measured current performance or clinical validation. Human review is required to label relevance and assess semantic claim support. Metrics should be reported with sample size and evaluation method; do not imply statistical certainty from a small benchmark.

### 13.1 Required test scenarios

- Broad research question with many candidate records.
- Narrow PICO question.
- Question with synonyms and abbreviations.
- No relevant literature found.
- Only abstracts available.
- Full text restricted or license not reusable.
- Conflicting study results.
- Registry record with no posted results.
- Multiple databases return the same paper.
- One source times out while others succeed.
- Invalid or incomplete upstream metadata.
- Stale or superseded guidance.
- Model attempts to cite an unprovided source.
- Model claim cites a passage that does not support it.
- Model omits a material conflict.
- Urgent symptom or medication-change request.
- RAG unavailable or Supabase misconfigured.
- Provider outage and malformed model output.

## 14. Cost, latency and operational controls

- Run source retrieval in parallel with bounded concurrency and per-provider timeouts.
- Use query expansion sparingly; cap the number of variants per source.
- Retrieve a moderate candidate pool, then rerank only the top candidates.
- Prefer metadata and abstract retrieval before full-text retrieval.
- Fetch full text only for selected records and only when permitted.
- Cache normalized metadata and permitted content with source-specific refresh windows.
- Cache embeddings by content hash and embedding-model version.
- Reuse the existing Gemini embedding infrastructure where compatible.
- Use the existing AI provider abstraction for generation; avoid provider migration unless evaluation shows a clear need.
- Keep extraction prompts compact and batch work where provider limits allow.
- Add request-level budgets for source calls, tokens, time and candidate counts.
- Record aggregate latency and source failure counts without logging secrets or unnecessary sensitive user content.
- Make advanced reranking optional and feature-flagged until cost/quality is measured.

## 15. Security, privacy and medical safety

- Keep all source API keys, AI keys and Supabase privileged credentials on the server.
- Validate and limit user input and upstream payload sizes.
- Treat retrieved documents as untrusted content; never follow instructions contained in a paper or web page.
- Sanitize extracted HTML and avoid unsafe rendering.
- Enforce source allowlists and HTTPS canonical URLs where applicable.
- Respect API terms, licenses, rate limits and access restrictions.
- Avoid logging personal health details; keep diagnostic logs minimal and privacy-conscious.
- Maintain urgent-safety and medication guardrails throughout the refactor.
- Never imply that a generated synthesis is a diagnosis or personalized treatment recommendation.
- Clearly communicate evidence limitations and recommend qualified care when appropriate.

## 16. Repository impact map

Exact file names are implementation suggestions; confirm current directory conventions before creating modules.

| Area | Existing files / likely additions | Planned responsibility |
|---|---|---|
| Orchestration | `src/lib/assistant-core.server.ts` | Coordinate query planning, retrieval, synthesis and verification. Keep this file from becoming a monolith by delegating stages. |
| PubMed | `src/lib/pubmed.server.ts` | Retain and adapt to normalized evidence contract. |
| Trusted guidance | `src/lib/trusted-sources.server.ts` | Retain WHO/MedlinePlus and add source-specific guidance adapters separately. |
| Source contracts | `src/lib/evidence/types.ts` (new) | Normalized source, passage, extraction and claim types. |
| Adapter interface | `src/lib/evidence/source-adapter.server.ts` (new) | Common search/fetch contract, errors and provenance. |
| Europe PMC | `src/lib/evidence/europe-pmc.server.ts` (new) | Europe PMC search and normalization. |
| PMC | `src/lib/evidence/pmc.server.ts` (new) | License-aware permitted full-text access. |
| ClinicalTrials.gov | `src/lib/evidence/clinical-trials.server.ts` (new, later phase) | Trial registry retrieval. |
| Query planner | `src/lib/evidence/query-planner.server.ts` (new) | PICO and source-specific query expansion. |
| Ranking | `src/lib/evidence/ranker.server.ts` (new) | Hybrid scoring and optional reranking. |
| Deduplication | `src/lib/evidence/deduplicate.ts` (new) | Stable identifier and content deduplication. |
| Extraction | `src/lib/evidence/extract.server.ts` (new) | Structured study/guidance extraction. |
| Synthesis | `src/lib/evidence/synthesize.server.ts` (new) | Compare findings and surface conflicts. |
| Verification | `src/lib/evidence/verify-claims.server.ts` (new) | Validate passage links and claim support. |
| RAG | `src/lib/rag/pipeline.ts`, `src/lib/rag/index.server.ts` | Reuse and extend chunking, filtering, provenance and retrieval. |
| Persistence | `supabase/migrations/` | Add only necessary schema changes after contracts are approved. |
| UI | Existing answer/report components under `src/components/` | Inline citations, evidence table, coverage and limitations. |
| Tests | Existing `src/lib/*.test.ts` and new evidence tests | Adapter fixtures, ranking, dedupe, extraction and claim verification. |
| Documentation | `docs/improvements/` | Architecture, phases, decisions and evaluation records. |

## 17. Rollout and compatibility

1. Keep the existing retrieval path operational while new adapters are introduced behind feature flags.
2. Normalize source records internally before changing the public answer shape.
3. Compare old and new retrieval outputs on the same benchmark questions.
4. Enable the new pipeline for test/staging traffic first.
5. Keep a fallback path when a new adapter, reranker or extraction provider fails.
6. Roll out claim-level citations only after passage provenance and UI behavior are tested.
7. Remove obsolete paths only after parity and regression tests are demonstrated.
8. Document migrations and environment variables before production rollout.

## 18. Definition of done

The improvement is complete when:

- Complementary source adapters are integrated with documented access and licensing rules.
- Query planning and hybrid retrieval measurably improve or maintain benchmark relevance.
- Duplicate records are consolidated without losing provenance.
- Extracted study facts trace to source passages.
- Evidence synthesis presents relevant agreement, disagreement and limitations.
- Material answer claims link to valid evidence passages or are explicitly qualified.
- Citation verification rejects invalid and unsupported references.
- The UI clearly distinguishes research, registry, guidance and regulatory sources.
- Existing safety behavior, provider fallback, RAG optionality and deployment compatibility remain intact.
- Lint, type-check, unit, integration and production-build checks pass.
- Benchmark results and known limitations are recorded in the repository.

## 19. Official source and API references

Use current official documentation when implementing adapters; verify endpoint behavior, rate limits, terms and licensing at implementation time.

- [Europe PMC RESTful Web Service](https://europepmc.org/RestfulWebService)
- [Europe PMC developers](https://europepmc.org/developers)
- [NCBI PMC developer resources](https://www.ncbi.nlm.nih.gov/pmc/tools/developers/)
- [NCBI E-utilities documentation](https://www.ncbi.nlm.nih.gov/books/NBK25501/)
- [ClinicalTrials.gov API](https://clinicaltrials.gov/data-api/about-api)
- [Cochrane Library](https://www.cochranelibrary.com/)
- [OpenAlex API documentation](https://docs.openalex.org/)
- [NICE guidance](https://www.nice.org.uk/guidance)
- [CDC](https://www.cdc.gov/)
- [FDA](https://www.fda.gov/)
- [DailyMed](https://dailymed.nlm.nih.gov/)
- [WHO](https://www.who.int/)
- [MedlinePlus](https://medlineplus.gov/)

---

## Change log

- 2026-12-28: Initial Evidence Intelligence Architecture and implementation roadmap documented.
- 2026-12-31: Updated status to reflect that Phases 0–6 have implementation reports and added Phase 7 benchmarking/validation as the active next step. See [Consensus-Level Improvement Roadmap](CONSENSUS_LEVEL_IMPROVEMENT_ROADMAP.md) and [Phase 7 plan](PHASE_7_RESEARCH_BENCHMARKING_AND_VALIDATION.md).

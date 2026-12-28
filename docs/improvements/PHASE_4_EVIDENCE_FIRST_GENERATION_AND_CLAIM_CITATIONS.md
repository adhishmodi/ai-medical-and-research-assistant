# Evidence Intelligence Phase 4 — Evidence-First Generation and Claim-Level Citations

**Status:** Implemented and CI-verified.

**Phase:** 4 of the Evidence Intelligence implementation roadmap  
**Date:** 2026-12-28  
**Repository:** [AI Medical & Research Assistant](https://github.com/adhishmodi/ai-medical-and-research-assistant)

---

## 1. Purpose and scope

Phase 4 connects the retrieval and structured extraction work from Phases 0–3 to answer generation. The objective is to make generated explanations traceable to the passages supplied to the model, then expose a transparent claim-level audit to the user.

This phase does not claim to prove scientific truth or clinical correctness. It adds a deterministic traceability check that identifies whether answer sentences have sufficiently matching retrieved passages.

### In scope

1. Build a bounded evidence packet from ranked direct-source records and available RAG matches.
2. Include stable evidence IDs, passage IDs, source titles and canonical source URLs in generation context.
3. Treat retrieved source text as untrusted reference material rather than instructions.
4. Run a deterministic post-generation claim-to-passage audit.
5. Classify claim support as verified, partially supported or unsupported using conservative lexical matching.
6. Attach the supporting source URL, source title and passage identifier to each supported claim.
7. Display claim audit results and source links in the assistant response UI.
8. Preserve existing answer shape, source grounding, provider failover, urgent safety routing and medication guardrails.
9. Add deterministic unit and assistant integration tests.

### Out of scope

- Natural-language inference or an LLM judge for semantic entailment.
- Human clinical review, risk-of-bias assessment or GRADE certainty assessment.
- Automatic meta-analysis, pooled effects or causal inference.
- New source adapters, full-text harvesting or licence-policy changes.
- Persistent storage of claim audits or passage snapshots.
- New database migrations, environment variables or external services.
- Changing the public `AssistantAnswer` response contract.

---

## 2. Detailed implementation plan

| Step | Planned work | Deliverable | Acceptance criteria |
|---|---|---|---|
| 4.1 | Inspect Phase 3 evidence contracts, extraction, assistant generation, source validation, streaming and response UI. | Baseline compatibility map | Existing answer schema, provider chain, retrieval, safety and source-card behavior are retained. |
| 4.2 | Create a bounded evidence packet from selected ranked records and RAG passages. | `src/lib/evidence/claims.ts` packet builder | Each passage has an evidence ID, passage ID, title and canonical URL; context respects the configured character budget. |
| 4.3 | Strengthen generation instructions around supplied evidence. | Updated assistant system/context prompt | Model is told to ground factual statements in retrieved passages, describe uncertainty and ignore instructions embedded in source text. |
| 4.4 | Segment generated answer fields into claims and compare each claim with exact retrieved passages. | Deterministic claim audit | Supported claims retain source/passage references; unsupported claims receive no fabricated citation. |
| 4.5 | Add audit summary to internal assistant metadata. | `meta.claimAudit` | Audit counts and claim records travel through the existing completion event and saved assistant result without changing `AssistantAnswer`. |
| 4.6 | Present claim status and supporting source links. | Updated `AnswerPanel` | Each claim shows its support state and links to the specific retrieved source; unsupported claims clearly state that no sufficiently matching passage was found. |
| 4.7 | Add unit and integration regression tests. | Claim audit tests and assistant pipeline assertions | Direct support, unsupported claims, bounded packets, no-evidence behavior and pipeline propagation are tested. |
| 4.8 | Document implementation, limitations and CI results. | This phase document and test execution log | The repository records exact commit, workflow and executed test results. |

---

## 3. Implementation delivered

### 3.1 Evidence packet construction

Added `src/lib/evidence/claims.ts`.

- Builds generation context from the selected ranked literature and guidance records plus RAG matches.
- Reuses Phase 3 passage extraction, preserving source record IDs and deterministic passage IDs.
- Labels each passage with its evidence ID, passage ID, title and canonical URL.
- Treats source text as untrusted reference content and explicitly instructs the generator not to follow embedded instructions.
- Applies the configured context character budget (default 9,000 characters).
- Excludes links that fail the application's specific HTTPS evidence URL validation.

The generation context uses the selected evidence records rather than arbitrary model-provided URLs. Existing source merging continues to attach the actual retrieved source records to the answer.

### 3.2 Claim-level traceability audit

Added `verifyAnswerClaims` in `src/lib/evidence/claims.ts`.

The audit:
1. Segments summary, key-information, considerations and care-guidance text into sentence-level claims.
2. Builds lexical token sets for each claim and retrieved passage.
3. Calculates claim-token coverage and a combined lexical support score.
4. Labels a claim **verified** only when a high-coverage match with at least four overlapping content tokens exists.
5. Labels a claim **partially supported** when a lower but meaningful coverage threshold is met.
6. Labels all other claims **unsupported**, with no supporting source references.
7. Retains up to three matching passage references for supported claims.

Each supporting reference includes the evidence ID, passage ID, direct/partial support label, source URL and source title. The audit reports total, verified, partially supported and unsupported claim counts.

**Interpretation:** “Verified” is the label for a deterministic lexical traceability match only. It is not semantic entailment, independent fact-checking, peer-review appraisal, or proof that a source supports every nuance of a claim. The algorithm may miss paraphrases or find lexical overlap without full semantic agreement. Human review remains necessary for high-stakes use.

### 3.3 Assistant pipeline integration

Updated `src/lib/assistant-core.server.ts`.

- Generation receives the bounded evidence packet with passage-level identifiers.
- The selected generation evidence is the same ranked literature/guidance subset used for the response.
- After structured response validation, retrieved source merging and medication guardrails, the assistant computes `meta.claimAudit`.
- The existing public answer fields remain unchanged.
- The existing provider chain, failover, SSE completion event and saved `FullAssistantResult` shape continue to carry the extended metadata.
- Deterministic urgent-safety responses and curated offline fallback responses do not receive a misleading claim audit. They continue to use their existing safety/fallback paths.

### 3.4 User interface

Updated `src/components/AnswerPanel.tsx` and `src/routes/assistant.tsx`.

The answer panel now includes a **Claim-level evidence check** section when a live generated answer includes an audit. It displays:
- claim type;
- verified, partially supported or unsupported status;
- claim text;
- supporting source title and link;
- support level and passage identifier; or
- an explicit message when no sufficiently matching retrieved passage was identified.

The UI includes a clear explanation that the check is a traceability signal, not proof of scientific or clinical validity. Existing answer sections, source filters, source cards, source comparison and safety notices remain in place.

### 3.5 Tests

Added:
- `src/lib/evidence/claims.test.ts`

Extended:
- `src/lib/assistant-core.server.test.ts`

Coverage includes:
- exact source and passage attribution for directly matching claims;
- unsupported claims receiving no source citation;
- bounded evidence packet generation and stable passage identifiers;
- explicit unsupported results when evidence is absent; and
- assistant pipeline propagation of the claim audit and source URL.

---

## 4. Files added or updated

### Added
- `src/lib/evidence/claims.ts`
- `src/lib/evidence/claims.test.ts`
- `docs/improvements/PHASE_4_EVIDENCE_FIRST_GENERATION_AND_CLAIM_CITATIONS.md`

### Updated
- `src/lib/evidence/types.ts` — claim evidence references now include source URL and title.
- `src/lib/assistant-core.server.ts` — bounded evidence packet and post-generation claim audit integration.
- `src/lib/assistant-core.server.test.ts` — assistant integration assertions.
- `src/components/AnswerPanel.tsx` — claim-level audit presentation.
- `src/routes/assistant.tsx` — passes audit metadata into the answer panel.
- `README.md` — Phase 4 documentation link.
- `testing/README.md` — updated test inventory.

---

## 5. Compatibility, safety and data handling

- The `AssistantAnswer` public content shape remains unchanged.
- Claim audit is added to internal `FullAssistantResult.meta` only.
- Existing SSE completion events and conversation saving already carry the full result object, so the audit metadata follows those paths.
- No database migration, environment variable or provider dependency is introduced.
- No model-generated URL is promoted to a verified source. Claim links are taken from retrieved evidence records and validated RAG source URLs.
- The system remains educational and must not diagnose, prescribe or replace qualified clinical care.
- Medication guardrails and deterministic urgent-safety handling are unchanged.
- Evidence packets contain retrieved abstract/guidance passages and RAG chunks; they do not imply full-text review.

---

## 6. Verification and exit criteria

**CI status:** PASS — [GitHub Actions run 52341707287](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52341707287).

| Exit criterion | Expected / implemented behavior |
|---|---|
| Generation context has source and passage provenance | Implemented |
| Evidence packet has a bounded character budget | Implemented |
| Retrieved source content is treated as untrusted data | Implemented |
| Claims are segmented and checked against retrieved passages | Implemented |
| Unsupported claims receive no fabricated citation | Implemented |
| Supported claims retain source URL and passage ID | Implemented |
| Claim audit is returned in assistant metadata | Implemented |
| Claim-level status and source links are visible in UI | Implemented |
| Existing public answer schema and safety routes are preserved | Implemented |
| Unit, integration, lint, build and TypeScript checks | PASS — [GitHub Actions run 52341707287](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52341707287) |

---

## 7. CI verification

**GitHub Actions:** [Run 52341707287](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52341707287) — **SUCCESS** on final Phase 4 code commit `33795a2f2d93ebab5294a1a6314f8d45de6928cb`. Frozen dependency installation passed. ESLint passed with zero errors (eight warnings). Vitest passed: 34 test files / 140 tests. Production build and TypeScript check passed. The test runner emitted its existing non-fatal two-Vite-server shutdown diagnostic after all tests passed. The build emitted existing non-fatal TanStack React Query module-level `use client` bundling warnings. The workflow completed successfully.

---

## 8. Known limitations and deferred work

1. Lexical overlap cannot reliably detect semantic entailment, negation scope, contradictory context, numerical unit mismatches or causal overstatement.
2. A claim may be lexically similar to a passage while misrepresenting its meaning. “Verified” must not be presented as a clinical or scientific validation.
3. Paraphrased but valid claims may be marked partially supported or unsupported.
4. Sentence segmentation is heuristic; complex lists, abbreviations and multi-clause claims can be split imperfectly.
5. The audit operates on retrieved abstracts, guidance text and RAG chunks, not necessarily full-text publications.
6. The model may generate a claim not represented in the supplied evidence; the audit identifies it but does not automatically rewrite or suppress the answer.
7. No human review workflow, reviewer adjudication or audit persistence is introduced.
8. The deterministic safety response and curated offline fallback are intentionally not given an evidence-verification badge because their safety/reference text is not generated from the current retrieved passage set.

---

## 9. Phase 4 exit assessment

Phase 4 establishes a first end-to-end traceability path from selected retrieved passages to generated answer claims and the user interface. It is a meaningful improvement over source-list-only citations, but it is not a validated claim-entailment or clinical fact-checking system.

**Next phase:** Phase 5 should focus on evaluation and quality measurement: build a human-reviewed claim-support benchmark, measure false support/unsupported rates, assess citation completeness and correctness, and use reviewer feedback to determine whether stronger semantic verification or reranking is justified.

---

## 10. Change log

- 2026-12-28: Added bounded evidence packet generation, deterministic claim-to-passage audit, assistant metadata integration, claim audit UI and regression tests.
- 2026-12-28: GitHub Actions run 52341707287 passed on code commit `33795a2f2d93ebab5294a1a6314f8d45de6928cb` (34 test files / 140 tests, lint, production build and TypeScript check).

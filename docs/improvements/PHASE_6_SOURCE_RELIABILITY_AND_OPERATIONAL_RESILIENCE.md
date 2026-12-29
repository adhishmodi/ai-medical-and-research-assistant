# Evidence Intelligence — Phase 6: Source Reliability and Operational Resilience

**Status:** Implemented and CI-verified.  
**Phase:** 6  
**Date:** 2026-12-29  
**Repository:** [AI Medical & Research Assistant](https://github.com/adhishmodi/ai-medical-and-research-assistant)

---

## 1. Purpose

Phase 6 addresses the continuous reliability and optimization work in the Evidence Intelligence roadmap. Phases 0–5 established normalized evidence contracts, source adapters, query planning and ranking, structured extraction, evidence-first claim traceability, and human-review evaluation tooling. This phase focuses on what happens when upstream sources repeatedly fail: avoid repeatedly sending traffic to an unhealthy source while preserving the successful results from other sources.

The implementation will use a small, process-local circuit breaker for each evidence adapter. It will not introduce persistent state or change the user-facing answer contract.

## 2. Workflow and repository review

Latest default-branch workflow checked before planning:

- [GitHub Actions run #447](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52412402653)
- Conclusion: **success**.
- Commit: `e1cf5c6e79b748fdf231c4ff7692d0bb0c843af5`.
- CI gates: frozen Bun install, ESLint, Vitest, production build and TypeScript check.

Reviewed the Phase 0–5 implementation documents, architecture roadmap, `.github/workflows/ci.yml`, adapter orchestration, per-source diagnostics, source fetch timeout helper, rate limiter, ranking, claim audit and existing adapter tests.

### Current reliability observations

- Source adapters already execute independently and return `ok`, `empty` or `unavailable` results.
- Adapter query variants are bounded to two per source and each failed variant is retried once.
- Existing upstream HTTP clients use `fetchWithTimeout` (typically 8–10 seconds).
- Europe PMC and PMC metadata requests also use a per-provider request-slot limiter.
- A source that repeatedly fails is still called again on every subsequent user request. There is no source-level health memory or circuit breaker.
- Per-source status and latency are included in internal assistant retrieval diagnostics, but the adapter's error code is not propagated into those diagnostics.

## 3. Scope and non-goals

### In scope

1. Add a process-local circuit breaker per source adapter.
2. Open a circuit after two consecutive failed retrieval batches for that source.
3. Skip requests while the circuit is open and return a structured `unavailable` result with `circuit_open`.
4. Allow a new probe after a 30-second cooldown; clear failure state after any successful adapter response, including a valid empty result.
5. Preserve per-source and per-query-variant failure isolation.
6. Apply the circuit breaker to both legacy adapter orchestration and query-plan orchestration.
7. Propagate safe adapter error codes into internal retrieval diagnostics.
8. Add deterministic unit/integration tests for threshold, cooldown, recovery, source isolation and successful-source preservation.
9. Update the testing log and repository documentation.

### Out of scope

- No ClinicalTrials.gov, NICE, CDC, FDA or DailyMed adapter in this phase. Those are a separate source-expansion workstream and should not be conflated with reliability work.
- No persistent circuit state, database migration, new environment variables or secrets.
- No change to source query syntax, ranking weights, generation prompts, claim-audit thresholds, UI, or public answer schema.
- No global distributed rate limiter. A process-local breaker is best-effort and does not coordinate separate serverless instances.
- No claims of measured latency improvement without a production traffic dataset.

## 4. Detailed implementation plan

| Step | Work | Deliverable | Acceptance criteria |
|---|---|---|---|
| 6.1 | Add circuit-breaker state machine | `src/lib/evidence/circuit-breaker.server.ts` | Per-source failure counts; threshold 2; 30-second cooldown; success resets state |
| 6.2 | Integrate into adapter orchestration | `src/lib/evidence/adapters.server.ts` | Both orchestration entry points skip open sources; successful sources still contribute records |
| 6.3 | Improve safe diagnostics | `SourceAdapterResult` and assistant metadata | Error code such as `source_unavailable` or `circuit_open` reaches internal diagnostics; no raw upstream error or secret is exposed |
| 6.4 | Add unit tests | `circuit-breaker.server.test.ts` | Threshold, cooldown, reset and per-source isolation |
| 6.5 | Add orchestration tests | `adapters.server.test.ts` | Repeated outage opens circuit; next request is skipped; a recovery response resets it; other adapters continue |
| 6.6 | Documentation | Phase 6 report, README, testing README and execution log | Process-local limitation and no-persistent-state design are explicit |
| 6.7 | CI verification | GitHub Actions | Frozen install, lint, all tests, production build and TypeScript check pass on final commit |

## 5. Circuit-breaker behavior

| State | Condition | Behavior |
|---|---|---|
| Closed | Fewer than 2 consecutive failed adapter batches | Execute source normally |
| Open | 2 or more consecutive failed batches and cooldown not elapsed | Skip source; return `unavailable` / `circuit_open` |
| Half-open probe | 30-second cooldown has elapsed | Permit a new request; success resets to closed, failure opens again |

A successful empty response is a healthy response: it proves that the source answered the request and must reset the failure counter. A failed query variant does not open the circuit if another variant for the same source succeeds. The breaker is updated once per source retrieval batch, not once per query variant.

## 6. Safety and compatibility

- Source results from healthy adapters remain available when another adapter is open or unavailable.
- Circuit state is keyed by adapter ID, not by user or query.
- No user query text is persisted by the breaker.
- Error diagnostics use fixed safe codes; raw upstream response bodies and credentials are not exposed.
- Existing source-level HTTP timeouts and request-slot rate limiting remain in place.
- Urgent-safety routing, medication guardrails, provider fallback, RAG optionality and claim auditing remain unchanged.
- The public `AssistantAnswer` response schema remains unchanged. The only metadata addition is optional internal diagnostic detail.

## 7. Test strategy

All tests use synthetic adapter functions and fake time; they do not call live biomedical APIs.

- Circuit remains closed after one failed retrieval batch.
- Circuit opens after the second consecutive failed batch.
- Open circuit rejects/skips work until cooldown expires.
- After cooldown, a successful response resets the breaker.
- A valid empty response also resets the breaker.
- Failure state for one source does not affect another.
- A partially successful query-plan batch resets the breaker even if another query variant failed.
- A circuit-open source does not prevent healthy adapters from returning records.
- Both legacy and query-plan orchestration obey the breaker.
- Internal diagnostics contain the safe error code.

## 8. Operational limitations

The breaker is deliberately process-local. On Vercel/serverless, separate warm instances have independent state, and a cold start resets it. It reduces repeated failures within a warm instance but is not a distributed availability guarantee. If production telemetry later demonstrates a need for cross-instance coordination, a shared store can be considered as a separate measured change.

The existing source fetch clients already have bounded HTTP timeouts; Phase 6 does not duplicate or replace those timeouts. Circuit breaking reduces repeated attempts during an upstream outage; it does not make an unavailable upstream service available.

## 9. Exit criteria

- [x] Circuit breaker helper implemented and unit tested.
- [x] Both adapter orchestration paths use it.
- [x] Successful and empty source responses reset failures.
- [x] Circuit-open status is reported without raw error details.
- [x] Healthy adapters continue when another source is open.
- [x] Documentation and testing log updated.
- [x] Final GitHub Actions workflow passes all gates.

## 10. Implementation results

### 10.1 Delivered implementation

- Added `src/lib/evidence/circuit-breaker.server.ts`: a per-adapter, process-local breaker that opens after two consecutive failed retrieval batches and permits a probe after a 30-second cooldown.
- Added `src/lib/evidence/circuit-breaker.server.test.ts`: state-machine tests for threshold, cooldown, half-open failure, successful recovery and adapter isolation.
- Integrated the breaker into both `retrieveEvidenceFromAdapters` and `retrieveEvidenceFromPlan`.
- A successful response with zero records is treated as a healthy response and closes the breaker.
- A query-plan batch with at least one successful variant closes the breaker even if another variant fails.
- Open sources return `unavailable` with the fixed diagnostic code `circuit_open`; healthy adapters continue to return records.
- Safe adapter error codes are now included in internal `sourceDiagnostics`; raw upstream exception text is not exposed.
- Extended adapter and assistant integration tests for outage isolation, recovery, legacy-path behavior and safe diagnostics.
- Existing HTTP timeouts, rate limiting, retrieval ranking, response generation, public answer schema and medical safety logic are unchanged.

### 10.2 Files changed

- Added `src/lib/evidence/circuit-breaker.server.ts`.
- Added `src/lib/evidence/circuit-breaker.server.test.ts`.
- Updated `src/lib/evidence/adapters.server.ts`.
- Updated `src/lib/evidence/adapters.server.test.ts`.
- Updated `src/lib/assistant-core.server.ts`.
- Updated `src/lib/assistant-core.server.test.ts`.
- Updated `README.md`, `testing/README.md` and `testing/TEST_EXECUTION_LOG.md`.

### 10.3 CI verification

**Final result: PASS** — [GitHub Actions run #457](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52455838641), implementation commit `fc300e4d6bb7500e4d038079ae50a85d548f2616`.

- Frozen Bun lockfile installation: PASS.
- ESLint: PASS, 0 errors and 8 existing warnings.
- Vitest: PASS, **35 test files / 154 tests**.
- Production build: PASS.
- TypeScript `tsc --noEmit`: PASS.

The first implementation workflow, run [#454](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52455734221), identified formatting errors only. Those were corrected; final run #457 passed every quality gate. The build retains the existing non-fatal TanStack React Query `use client` bundling warnings.

### 10.4 Limitations and deferred work

- Circuit state is process-local. Separate Vercel/serverless instances do not share it, and cold starts reset it. It is a best-effort per-warm-instance resilience mechanism, not a distributed circuit breaker.
- The cooldown permits best-effort half-open probes; concurrent requests in one instance may probe at the same time.
- The breaker reduces repeated requests to a failing source; it does not fix upstream outages or replace source-level fetch timeouts.
- No production latency or availability improvement is claimed without deployment telemetry.
- Additional source adapters (ClinicalTrials.gov, NICE, CDC, FDA and DailyMed) remain a separate source-expansion task.
- No new database migration, environment variable or secret was required.

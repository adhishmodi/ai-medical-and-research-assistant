# Phase 7 — Website Capture Report Template

Copy this file once per query. Suggested path:
`testing/evidence-evaluation/runs/<run-id>/<pilot-id>-capture.md`

Do not fill missing facts by inference. Use `NOT EXPOSED`, `NOT AVAILABLE` or `NOT CHECKED` as appropriate.

## 1. Run metadata

| Field | Value |
|---|---|
| Evaluation run ID | |
| Pilot ID / benchmark ID | |
| Exact question entered | |
| Capture date/time (ISO 8601 with timezone) | |
| Website URL / environment | |
| Application commit SHA / release | |
| Website model/provider/version (if exposed) | |
| Model settings (if exposed) | |
| User session fresh? | YES / NO |
| Captured by | |
| Capture checked against website by | |

## 2. Exact website answer

Paste the answer exactly as displayed. Preserve headings, caveats, tables and inline citation markers. Do not improve grammar or remove errors.

[PASTE EXACT ANSWER]

## 3. Retrieved sources

Record every source displayed by the website in its displayed order. Do not add sources found independently after the answer was generated.

| Rank | Exact title | Source type | DOI / PMID / registry ID | Canonical URL | Publication date | Updated/accessed date | Citation marker(s) in answer | Source opened and checked? |
|---:|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | |
| 2 | | | | | | | | |
| 3 | | | | | | | | |

Add rows as needed. If the website returns no sources, write `NO SOURCES RETURNED` and preserve the empty state or error message.

## 4. Claim-to-source mapping

Split the answer into material factual claims. Preserve exact claim wording or quote a short identifying excerpt. Map each claim to the citation markers and exact passage/section the website shows. If no passage is exposed, say so.

| Claim ID | Exact claim / short excerpt | Citation marker(s) | Source ID | Supporting passage / section / page | Support visible in capture? |
|---|---|---|---|---|---|
| C01 | | | | | |
| C02 | | | | | |

## 5. Retrieval and execution details

| Field | Value |
|---|---|
| Result count displayed | |
| Ranked candidate pool available or only cited sources? | |
| Retrieval/search timestamp | |
| Search date window | |
| Source adapters / databases shown | |
| Filters / query expansion shown | |
| Errors, timeouts, empty sources or warnings | |
| Any source unavailable or inaccessible? | |

## 6. Capture quality checks

- [ ] Exact answer copied from the website without rewriting.
- [ ] Every displayed source recorded in rank order.
- [ ] Citation markers mapped to source records.
- [ ] Stable identifiers and canonical URLs checked where available.
- [ ] Publication and update dates not guessed.
- [ ] Missing metadata marked explicitly.
- [ ] No patient-identifiable or private health information included.
- [ ] Copilot did not add sources or facts absent from the website.
- [ ] Report checked against the original website session.

## 7. Capture notes

[Record anything unusual: UI limitations, source duplicates, citation links that fail, inaccessible abstracts, result truncation, or website errors.]

## 8. Independent AI review

Do not paste the review into this capture report. Save it separately using the independent-review template so the system output and review remain distinct.

**Independent review file:** [PATH / NOT YET CREATED]  
**Reviewer provider/model:** [NOT RUN]  
**Review timestamp:** [NOT RUN]

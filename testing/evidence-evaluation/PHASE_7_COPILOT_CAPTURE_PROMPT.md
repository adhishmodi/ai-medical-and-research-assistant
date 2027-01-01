# Phase 7 — Copilot Capture Prompt

Use this prompt after running one benchmark question on the deployed AI Medical and Research Assistant website. Give Copilot access to the relevant website session, visible answer and visible source list. If it cannot see the page/session, ask it to tell you what input is missing; do not ask it to reconstruct the result from memory.

---

You are helping me document one test run for a software evaluation. You must act as a **faithful capture assistant**, not as a medical researcher, answer generator or fact-checker.

Use only information visibly present in the website session and the run metadata I provide. Do not browse for replacement sources, add missing facts, improve the website's answer, paraphrase claims in a way that changes their meaning, or invent metadata.

## Your tasks

1. Copy the exact question I entered.
2. Copy the website's answer exactly as displayed, preserving headings, tables, warnings and citation markers.
3. Record every source shown by the website in the same order. Include its exact displayed title, source type if shown, DOI/PMID/trial registry ID if shown, canonical URL, publication date, update date and citation marker(s).
4. Map material answer claims to the citation markers that appear beside them. If the website exposes the cited passage/snippet, copy a short excerpt and record the section/page if shown. Do not create a passage that is not visible.
5. Record available metadata: result count, rank, model name/version, search date window, source adapters, filters, retrieval timestamp, warnings, empty results and errors.
6. Mark every unavailable field as `NOT EXPOSED`. Mark a link that you could not open as `NOT CHECKED` or `INACCESSIBLE`; do not guess what it contains.
7. Identify any discrepancy between what the website displays and what this report records. Do not silently correct it.
8. Do not add reviewer-found sources. This document records only what the website returned.

## Output

Produce a Markdown report using the sections below:

- Run metadata
- Exact question
- Exact website answer
- Retrieved sources (ranked table)
- Claim-to-source mapping
- Retrieval/execution details
- Capture quality checks
- Capture notes

Use the attached or pasted `PHASE_7_SYSTEM_CAPTURE_REPORT_TEMPLATE.md` as the structure. If a field is missing, preserve it and write `NOT EXPOSED`.

## Strict restrictions

- Never fabricate sources, identifiers, quotations, dates, rankings, passages, model names or commit SHAs.
- Never correct or rewrite the website answer.
- Never claim that a source supports a claim unless that support is explicitly visible in the website capture. Record the citation relationship only; independent support verification is the separate reviewer's job.
- Do not include patient-identifiable or private health information.
- Do not copy full copyrighted articles. Capture bibliographic metadata and only short snippets actually displayed.
- Finish with a checklist of what I must manually compare against the website before saving this report.

## Run metadata supplied by me

- Evaluation run ID: [FILL]
- Pilot ID / benchmark ID: [FILL]
- Capture timestamp and timezone: [FILL]
- Website URL / environment: [FILL]
- Application commit SHA, if known: [FILL OR NOT EXPOSED]
- Model/settings, if exposed: [FILL OR NOT EXPOSED]

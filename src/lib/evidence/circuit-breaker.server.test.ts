import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  isSourceCircuitOpen,
  recordSourceFailure,
  recordSourceSuccess,
  resetSourceCircuitBreakers,
} from "./circuit-breaker.server";

describe("source circuit breaker", () => {
  beforeEach(() => {
    resetSourceCircuitBreakers();
    vi.useRealTimers();
  });

  it("stays closed after one failure and opens after two consecutive failures", () => {
    recordSourceFailure("pubmed", 1_000);
    expect(isSourceCircuitOpen("pubmed", 1_001)).toBe(false);

    recordSourceFailure("pubmed", 2_000);
    expect(isSourceCircuitOpen("pubmed", 2_001)).toBe(true);
  });

  it("allows a probe after the 30-second cooldown", () => {
    recordSourceFailure("pubmed", 1_000);
    recordSourceFailure("pubmed", 2_000);

    expect(isSourceCircuitOpen("pubmed", 31_999)).toBe(true);
    expect(isSourceCircuitOpen("pubmed", 32_000)).toBe(false);
  });

  it("reopens after a failed half-open probe", () => {
    recordSourceFailure("pubmed", 1_000);
    recordSourceFailure("pubmed", 2_000);

    expect(isSourceCircuitOpen("pubmed", 32_000)).toBe(false);
    recordSourceFailure("pubmed", 32_001);
    expect(isSourceCircuitOpen("pubmed", 32_002)).toBe(true);
  });

  it("closes after a successful response, including a successful empty response", () => {
    recordSourceFailure("pubmed", 1_000);
    recordSourceFailure("pubmed", 2_000);
    recordSourceSuccess("pubmed");

    expect(isSourceCircuitOpen("pubmed", 2_001)).toBe(false);
    recordSourceFailure("pubmed", 3_000);
    expect(isSourceCircuitOpen("pubmed", 3_001)).toBe(false);
  });

  it("keeps circuit state isolated by source", () => {
    recordSourceFailure("pubmed", 1_000);
    recordSourceFailure("pubmed", 2_000);

    expect(isSourceCircuitOpen("pubmed", 2_001)).toBe(true);
    expect(isSourceCircuitOpen("europe_pmc", 2_001)).toBe(false);
  });
});

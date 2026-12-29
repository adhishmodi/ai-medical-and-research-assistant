const FAILURE_THRESHOLD = 2;
const COOLDOWN_MS = 30_000;

type CircuitState = {
  consecutiveFailures: number;
  openedAt: number | null;
};

const circuits = new Map<string, CircuitState>();

/**
 * Process-local, per-source circuit breaker.
 * An elapsed cooldown permits one or more best-effort half-open probes;
 * a successful source response closes the circuit.
 */
export function isSourceCircuitOpen(source: string, now = Date.now()): boolean {
  const state = circuits.get(source);
  if (!state || state.consecutiveFailures < FAILURE_THRESHOLD || state.openedAt === null) {
    return false;
  }
  return now - state.openedAt < COOLDOWN_MS;
}

export function recordSourceFailure(source: string, now = Date.now()): void {
  const previous = circuits.get(source);
  const isHalfOpenProbe =
    previous !== undefined &&
    previous.consecutiveFailures >= FAILURE_THRESHOLD &&
    previous.openedAt !== null &&
    now - previous.openedAt >= COOLDOWN_MS;

  if (isHalfOpenProbe) {
    circuits.set(source, {
      consecutiveFailures: FAILURE_THRESHOLD,
      openedAt: now,
    });
    return;
  }

  const consecutiveFailures = (previous?.consecutiveFailures ?? 0) + 1;
  circuits.set(source, {
    consecutiveFailures,
    openedAt: consecutiveFailures >= FAILURE_THRESHOLD ? now : null,
  });
}

export function recordSourceSuccess(source: string): void {
  circuits.delete(source);
}

/** Test-only state reset; production callers should not use this. */
export function resetSourceCircuitBreakers(): void {
  circuits.clear();
}

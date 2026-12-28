const queues = new Map<string, Promise<void>>();
const lastRequestAt = new Map<string, number>();

/** Serialize requests per provider and enforce a small minimum interval. */
export async function waitForEvidenceRequestSlot(key: string, intervalMs = 100): Promise<void> {
  const previous = queues.get(key) ?? Promise.resolve();
  const current = previous.then(async () => {
    const elapsed = Date.now() - (lastRequestAt.get(key) ?? 0);
    const delay = Math.max(0, intervalMs - elapsed);
    if (delay > 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, delay));
    }
    lastRequestAt.set(key, Date.now());
  });
  queues.set(key, current);
  await current;
}

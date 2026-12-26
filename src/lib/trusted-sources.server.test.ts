import { afterEach, describe, expect, it, vi } from "vitest";
import { searchTrustedSources } from "./trusted-sources.server";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("searchTrustedSources", () => {
  it("retrieves MedlinePlus and WHO sources with validated official URLs", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = new URL(String(input));
        if (url.hostname === "wsearch.nlm.nih.gov") {
          return new Response(
            `
              <root>
                <document url="https://medlineplus.gov/highbloodpressure.html">
                  <content name="title">Hypertension</content>
                  <content name="FullSummary">High blood pressure information &amp; guidance.</content>
                </document>
              </root>
            `,
            { status: 200 },
          );
        }
        if (url.hostname === "www.who.int") {
          return new Response(
            JSON.stringify({
              value: [
                {
                  Title: "Hypertension",
                  Summary: "WHO information about high blood pressure.",
                  ItemDefaultUrl: "https://www.who.int/health-topics/hypertension",
                },
              ],
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        throw new Error("Unexpected trusted-source host: " + url.hostname);
      }),
    );

    const sources = await searchTrustedSources("hypertension", 6);

    expect(sources).toHaveLength(2);
    expect(sources.map((source) => source.organization)).toEqual(
      expect.arrayContaining([
        "MedlinePlus / U.S. National Library of Medicine",
        "World Health Organization",
      ]),
    );
    expect(sources.every((source) => source.url.startsWith("https://"))).toBe(true);
    expect(sources.every((source) => source.category === "guidance")).toBe(true);
  });

  it("rejects non-official source URLs instead of presenting them as trusted guidance", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = new URL(String(input));
        if (url.hostname === "wsearch.nlm.nih.gov") {
          return new Response(
            `
              <root>
                <document url="https://example.com/fake-health-topic">
                  <content name="title">Hypertension</content>
                  <content name="FullSummary">Untrusted source content.</content>
                </document>
              </root>
            `,
            { status: 200 },
          );
        }
        if (url.hostname === "www.who.int") {
          return new Response(
            JSON.stringify({
              value: [
                {
                  Title: "Hypertension",
                  Summary: "WHO health topic.",
                  ItemDefaultUrl: "https://example.com/not-who",
                },
              ],
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        throw new Error("Unexpected trusted-source host: " + url.hostname);
      }),
    );

    await expect(searchTrustedSources("hypertension", 6)).resolves.toEqual([]);
  });
});

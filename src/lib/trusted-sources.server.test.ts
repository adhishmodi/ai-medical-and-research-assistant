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

  it("filters unrelated MedlinePlus fallback hits and strips markup from titles", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = new URL(String(input));
        if (url.hostname === "wsearch.nlm.nih.gov") {
          return new Response(
            `
              <root>
                <document url="https://medlineplus.gov/diabetesmellitus.html">
                  <content name="title">&lt;span class="qt9"&gt;Diabetes&lt;/span&gt; Type 2</content>
                  <content name="FullSummary">Information about type 2 diabetes.</content>
                </document>
                <document url="https://medlineplus.gov/copd.html">
                  <content name="title">Chronic obstructive pulmonary disease</content>
                  <content name="FullSummary">General respiratory information.</content>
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
                  Title: "Chronic obstructive pulmonary disease",
                  Summary: "General respiratory information.",
                  ItemDefaultUrl:
                    "https://www.who.int/health-topics/chronic-obstructive-pulmonary-disease",
                },
              ],
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        throw new Error("Unexpected trusted-source host: " + url.hostname);
      }),
    );

    const sources = await searchTrustedSources(
      "What are the latest treatments for type 2 diabetes?",
      6,
    );

    expect(sources).toHaveLength(1);
    expect(sources[0]?.title).toBe("Diabetes Type 2");
    expect(sources[0]?.url).toBe("https://medlineplus.gov/diabetesmellitus.html");
    expect(
      sources.some((source) => /pulmonary|respiratory/i.test(source.title + source.description)),
    ).toBe(false);
  });
  it("rejects broad WHO catalogue URLs even when they use an official domain", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = new URL(String(input));
        if (url.hostname === "wsearch.nlm.nih.gov") {
          return new Response("<root />", { status: 200 });
        }
        if (url.hostname === "www.who.int") {
          return new Response(
            JSON.stringify({
              value: [
                {
                  Title: "Diabetes",
                  Summary: "WHO information about diabetes.",
                  ItemDefaultUrl: "https://www.who.int/health-topics",
                },
              ],
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        throw new Error("Unexpected trusted-source host: " + url.hostname);
      }),
    );

    await expect(searchTrustedSources("diabetes", 6)).resolves.toEqual([]);
  });

  it("resolves a WHO topic slug when the API also supplies a generic landing URL", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = new URL(String(input));
        if (url.hostname === "wsearch.nlm.nih.gov") {
          return new Response("<root />", { status: 200 });
        }
        if (url.hostname === "www.who.int") {
          return new Response(
            JSON.stringify({
              value: [
                {
                  Title: "Diabetes",
                  Summary: "WHO information about diabetes.",
                  ItemDefaultUrl: "https://www.who.int/health-topics",
                  UrlName: "diabetes",
                },
              ],
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        throw new Error("Unexpected trusted-source host: " + url.hostname);
      }),
    );

    const sources = await searchTrustedSources("diabetes", 6);
    expect(sources).toHaveLength(1);
    expect(sources[0]?.url).toBe("https://www.who.int/health-topics/diabetes");
  });

});

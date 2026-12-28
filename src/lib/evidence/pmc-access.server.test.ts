import { afterEach, describe, expect, it, vi } from "vitest";
import { lookupPmcAccess } from "./pmc-access.server";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("lookupPmcAccess", () => {
  it("rejects invalid PMC identifiers without making a request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const result = await lookupPmcAccess("not-a-pmcid");
    expect(result.access).toBe("unavailable");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns a full-text URL only for a recognized reusable license", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            '<OA><records><record id="PMC123" license="CC BY 4.0"><link format="tgz" href="https://example.org/file.tgz"/></record></records></OA>',
            { status: 200 },
          ),
        ),
    );
    const result = await lookupPmcAccess("PMC123");
    expect(result.access).toBe("open");
    expect(result.license).toBe("CC BY 4.0");
    expect(result.fullTextUrl).toContain("/PMC123/fullTextXML");
  });

  it("does not expose full-text URLs for unknown or restrictive licenses", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            '<OA><records><record id="PMC123" license="CC BY-ND 4.0"/></records></OA>',
            { status: 200 },
          ),
        ),
    );
    const result = await lookupPmcAccess("PMC123");
    expect(result.access).toBe("restricted");
    expect(result.fullTextUrl).toBeUndefined();
  });
});

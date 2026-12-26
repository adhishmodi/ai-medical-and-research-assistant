import { afterEach, describe, expect, it } from "vitest";
import { Route } from "./health";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

async function callHealthRoute(): Promise<Response> {
  const server = Route.options.server as unknown as {
    handlers: { GET: (context: { request: Request }) => Promise<Response> };
  };
  return server.handlers.GET({
    request: new Request("https://example.test/api/health"),
  });
}

describe("GET /api/health contract", () => {
  it("returns 200 and a sanitized readiness payload when required configuration is complete", async () => {
    process.env["GEMINI_API_KEY"] = "synthetic-gemini-secret";
    process.env["SUPABASE_URL"] = "https://synthetic-project.supabase.co";
    process.env["SUPABASE_SECRET_KEY"] = "synthetic-supabase-secret";
    process.env["GEMINI_EMBEDDING_MODEL"] = "gemini-embedding-001";
    process.env["GEMINI_EMBEDDING_DIMENSIONS"] = "768";

    const response = await callHealthRoute();
    const body = (await response.json()) as {
      status: string;
      ready: boolean;
      configuration: Record<string, string>;
    };

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(body.status).toBe("ok");
    expect(body.ready).toBe(true);
    expect(JSON.stringify(body)).not.toContain("synthetic-gemini-secret");
    expect(JSON.stringify(body)).not.toContain("synthetic-supabase-secret");
    expect(JSON.stringify(body)).not.toContain("synthetic-project");
  });

  it("returns core readiness when optional Supabase configuration is missing", async () => {
    process.env["GEMINI_API_KEY"] = "synthetic-gemini-secret";
    delete process.env["SUPABASE_URL"];
    delete process.env["SUPABASE_SECRET_KEY"];

    const response = await callHealthRoute();
    const body = (await response.json()) as {
      status: string;
      ready: boolean;
      configuration: Record<string, string>;
    };

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(body.status).toBe("ok");
    expect(body.ready).toBe(true);
    expect(body.configuration["supabase"]).toBe("missing");
    expect(body.configuration["rag"]).toBe("missing");
    expect(JSON.stringify(body)).not.toContain("synthetic-gemini-secret");
  });
});

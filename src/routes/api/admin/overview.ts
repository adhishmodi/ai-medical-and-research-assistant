import { createFileRoute } from "@tanstack/react-router";
import { getConfiguredProviderNames } from "@/lib/ai/providers.server";
import { getBackendHealth } from "@/lib/health-status.server";
import { authErrorResponse, requireAdmin } from "@/lib/platform/auth.server";
import {
  getActiveStorageMode,
  getPlatformCounts,
  listAllUsers,
  listAuditLogs,
} from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/admin/overview")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          await requireAdmin(request);
          const [health, counts, users, auditLogs] = await Promise.all([
            Promise.resolve(getBackendHealth()),
            getPlatformCounts(),
            listAllUsers(),
            listAuditLogs(40),
          ]);

          return Response.json(
            {
              health,
              storageMode: getActiveStorageMode(),
              configuredProviders: getConfiguredProviderNames(),
              counts,
              users,
              auditLogs,
            },
            { headers: { "Cache-Control": "no-store" } },
          );
        } catch (error) {
          return authErrorResponse(error);
        }
      },
    },
  },
});

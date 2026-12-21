import { createFileRoute } from "@tanstack/react-router";
import { getAdminBootstrapStatus, getSessionUser } from "@/lib/platform/auth.server";
import { getActiveStorageMode } from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/auth/me")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [user, bootstrap] = await Promise.all([
          getSessionUser(request),
          getAdminBootstrapStatus(),
        ]);

        return Response.json(
          {
            user,
            storageMode: getActiveStorageMode(),
            bootstrap,
          },
          { headers: { "Cache-Control": "no-store" } },
        );
      },
    },
  },
});

import { createFileRoute } from "@tanstack/react-router";
import { authErrorResponse, requireAdmin } from "@/lib/platform/auth.server";
import { DEFAULT_RAG_EVAL_FIXTURES, evaluateRagSuite } from "@/lib/rag/eval";
import { recordAuditLog } from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/admin/rag-eval")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const admin = await requireAdmin(request);
          const summary = evaluateRagSuite(DEFAULT_RAG_EVAL_FIXTURES);
          await recordAuditLog({
            actorUserId: admin.id,
            action: "admin.rag_eval",
            outcome: "success",
            metadata: {
              queryCount: summary.queryCount,
              avgRecallAtK: summary.avgRecallAtK,
              avgPrecisionAtK: summary.avgPrecisionAtK,
            },
          });
          return Response.json({ summary });
        } catch (error) {
          return authErrorResponse(error);
        }
      },
    },
  },
});

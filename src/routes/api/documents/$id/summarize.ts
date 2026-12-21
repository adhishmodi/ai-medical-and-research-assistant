import { createFileRoute } from "@tanstack/react-router";
import { authErrorResponse, requireAuth } from "@/lib/platform/auth.server";
import { summarizeDocumentWithAI } from "@/lib/platform/documents.server";
import {
  getDocumentById,
  getDocumentChunks,
  recordAuditLog,
  updateDocumentSummary,
} from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/documents/$id/summarize")({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        try {
          const user = await requireAuth(request);
          const doc = await getDocumentById(params.id);
          if (!doc) {
            return Response.json({ error: "Document not found." }, { status: 404 });
          }
          if (doc.userId !== user.id && user.role !== "admin") {
            return Response.json({ error: "Access denied." }, { status: 403 });
          }

          const chunks = await getDocumentChunks(doc.id);
          if (chunks.length === 0) {
            return Response.json(
              { error: "Document contains no extracted text chunks." },
              { status: 422 },
            );
          }

          try {
            const summary = await summarizeDocumentWithAI(doc.filename, chunks);
            const updated = await updateDocumentSummary(doc.id, summary);
            await recordAuditLog({
              actorUserId: user.id,
              action: "document.summarize",
              targetType: "document",
              targetId: doc.id,
              outcome: "success",
            });
            return Response.json({ document: updated ?? { ...doc, summary }, summary });
          } catch (err) {
            return Response.json(
              { error: err instanceof Error ? err.message : "Failed to summarize document." },
              { status: 503 },
            );
          }
        } catch (error) {
          return authErrorResponse(error);
        }
      },
    },
  },
});

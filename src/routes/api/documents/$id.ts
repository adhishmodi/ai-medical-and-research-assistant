import { createFileRoute } from "@tanstack/react-router";
import { authErrorResponse, requireAuth } from "@/lib/platform/auth.server";
import {
  deleteDocument,
  getDocumentById,
  getDocumentChunks,
  recordAuditLog,
} from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/documents/$id")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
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
          return Response.json({
            document: { ...doc, chunkCount: chunks.length },
            previewChunks: chunks.slice(0, 6).map((c) => ({
              chunkIndex: c.chunkIndex,
              excerpt: c.content.slice(0, 400) + (c.content.length > 400 ? "…" : ""),
            })),
          });
        } catch (error) {
          return authErrorResponse(error);
        }
      },
      DELETE: async ({ request, params }) => {
        try {
          const user = await requireAuth(request);
          const doc = await getDocumentById(params.id);
          if (!doc) {
            return Response.json({ error: "Document not found." }, { status: 404 });
          }
          if (doc.userId !== user.id && user.role !== "admin") {
            return Response.json({ error: "Access denied." }, { status: 403 });
          }
          await deleteDocument(doc.id);
          await recordAuditLog({
            actorUserId: user.id,
            action: "document.delete",
            targetType: "document",
            targetId: doc.id,
            outcome: "success",
          });
          return Response.json({ deleted: true });
        } catch (error) {
          return authErrorResponse(error);
        }
      },
    },
  },
});

import { createFileRoute } from "@tanstack/react-router";
import { authErrorResponse, requireAuth } from "@/lib/platform/auth.server";
import { answerDocumentQuestionWithAI } from "@/lib/platform/documents.server";
import { getDocumentById, getDocumentChunks, recordAuditLog } from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/documents/$id/ask")({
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

          let body: { question?: unknown };
          try {
            body = (await request.json()) as { question?: unknown };
          } catch {
            return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
          }

          const question = typeof body.question === "string" ? body.question.trim() : "";
          if (question.length < 4 || question.length > 1000) {
            return Response.json(
              { error: "Question must be between 4 and 1,000 characters." },
              { status: 400 },
            );
          }

          const chunks = await getDocumentChunks(doc.id);
          const result = await answerDocumentQuestionWithAI(doc.filename, chunks, question);

          await recordAuditLog({
            actorUserId: user.id,
            action: "document.ask",
            targetType: "document",
            targetId: doc.id,
            outcome: "success",
            metadata: { citedChunks: result.citations.length },
          });

          return Response.json({ result });
        } catch (error) {
          return authErrorResponse(error);
        }
      },
    },
  },
});

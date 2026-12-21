import { createFileRoute } from "@tanstack/react-router";
import { authErrorResponse, requireAuth } from "@/lib/platform/auth.server";
import {
  deleteConversation,
  getConversationById,
  recordAuditLog,
  renameConversation,
} from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/conversations/$id")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        try {
          const user = await requireAuth(request);
          const conversation = await getConversationById(params.id);
          if (!conversation) {
            return Response.json({ error: "Conversation not found." }, { status: 404 });
          }
          if (conversation.userId !== user.id && user.role !== "admin") {
            return Response.json({ error: "Access denied." }, { status: 403 });
          }
          return Response.json({ conversation });
        } catch (error) {
          return authErrorResponse(error);
        }
      },
      PATCH: async ({ request, params }) => {
        try {
          const user = await requireAuth(request);
          const existing = await getConversationById(params.id);
          if (!existing) {
            return Response.json({ error: "Conversation not found." }, { status: 404 });
          }
          if (existing.userId !== user.id && user.role !== "admin") {
            return Response.json({ error: "Access denied." }, { status: 403 });
          }
          let body: { title?: unknown };
          try {
            body = (await request.json()) as { title?: unknown };
          } catch {
            return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
          }
          const title = typeof body.title === "string" ? body.title.trim() : "";
          if (title.length < 2 || title.length > 140) {
            return Response.json(
              { error: "Title must be between 2 and 140 characters." },
              { status: 400 },
            );
          }
          const updated = await renameConversation(params.id, title);
          await recordAuditLog({
            actorUserId: user.id,
            action: "conversation.rename",
            targetType: "conversation",
            targetId: params.id,
            outcome: "success",
          });
          return Response.json({ conversation: updated });
        } catch (error) {
          return authErrorResponse(error);
        }
      },
      DELETE: async ({ request, params }) => {
        try {
          const user = await requireAuth(request);
          const existing = await getConversationById(params.id);
          if (!existing) {
            return Response.json({ error: "Conversation not found." }, { status: 404 });
          }
          if (existing.userId !== user.id && user.role !== "admin") {
            return Response.json({ error: "Access denied." }, { status: 403 });
          }
          await deleteConversation(params.id);
          await recordAuditLog({
            actorUserId: user.id,
            action: "conversation.delete",
            targetType: "conversation",
            targetId: params.id,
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

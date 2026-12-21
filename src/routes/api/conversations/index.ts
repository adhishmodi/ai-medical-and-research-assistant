import { createFileRoute } from "@tanstack/react-router";
import type { FullAssistantResult } from "@/lib/assistant-core.server";
import { authErrorResponse, requireAuth } from "@/lib/platform/auth.server";
import {
  listConversationsForUser,
  recordAuditLog,
  saveConversationRecord,
} from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/conversations/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const user = await requireAuth(request);
          const conversations = await listConversationsForUser(user.id);
          return Response.json({ conversations });
        } catch (error) {
          return authErrorResponse(error);
        }
      },
      POST: async ({ request }) => {
        try {
          const user = await requireAuth(request);
          let body: { id?: unknown; title?: unknown; messages?: unknown };
          try {
            body = (await request.json()) as typeof body;
          } catch {
            return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
          }

          if (!Array.isArray(body.messages) || body.messages.length === 0) {
            return Response.json(
              { error: "Conversation must include at least one message." },
              { status: 400 },
            );
          }

          const messages = body.messages
            .filter(
              (item): item is Record<string, unknown> => Boolean(item) && typeof item === "object",
            )
            .slice(0, 60)
            .map((m) => {
              const role: "user" | "assistant" | "system" =
                m["role"] === "user" || m["role"] === "assistant" || m["role"] === "system"
                  ? m["role"]
                  : "user";
              const content = typeof m["content"] === "string" ? m["content"].slice(0, 8000) : "";
              const answer = (m["answer"] ?? null) as FullAssistantResult | null;
              const routeCategory =
                typeof m["routeCategory"] === "string" ? m["routeCategory"] : null;
              const providerLabel =
                typeof m["providerLabel"] === "string" ? m["providerLabel"] : null;
              return { role, content, answer, routeCategory, providerLabel };
            })
            .filter((m) => m.content.trim().length > 0);

          if (messages.length === 0) {
            return Response.json(
              { error: "Conversation must include valid message text." },
              { status: 400 },
            );
          }

          const title =
            typeof body.title === "string" && body.title.trim()
              ? body.title.trim()
              : (messages.find((m) => m.role === "user")?.content.slice(0, 120) ??
                "Research conversation");

          const conversation = await saveConversationRecord({
            ...(typeof body.id === "string" && body.id.trim() ? { id: body.id.trim() } : {}),
            userId: user.id,
            title,
            messages,
          });

          await recordAuditLog({
            actorUserId: user.id,
            action: "conversation.save",
            targetType: "conversation",
            targetId: conversation.id,
            outcome: "success",
          });

          return Response.json({ conversation }, { status: 201 });
        } catch (error) {
          return authErrorResponse(error);
        }
      },
    },
  },
});

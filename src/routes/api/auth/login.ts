import { createFileRoute } from "@tanstack/react-router";
import { createSessionToken, validateEmail, verifyPassword } from "@/lib/platform/auth.server";
import {
  findUserByEmail,
  getActiveStorageMode,
  recordAuditLog,
  toPublicUser,
} from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/auth/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { email?: unknown; password?: unknown };
        try {
          body = (await request.json()) as typeof body;
        } catch {
          return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
        }

        const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
        const password = typeof body.password === "string" ? body.password : "";

        if (!validateEmail(email) || !password) {
          return Response.json(
            { error: "Please enter both a valid email address and password." },
            { status: 400 },
          );
        }

        const user = await findUserByEmail(email);
        if (!user || !verifyPassword(password, user.passwordHash)) {
          await recordAuditLog({
            actorUserId: user?.id ?? null,
            action: "auth.login",
            outcome: "failure",
            metadata: { reason: "invalid_credentials" },
          });
          return Response.json({ error: "Invalid email or password." }, { status: 401 });
        }

        if (!user.isActive) {
          await recordAuditLog({
            actorUserId: user.id,
            action: "auth.login",
            outcome: "failure",
            metadata: { reason: "account_deactivated" },
          });
          return Response.json(
            { error: "This account has been deactivated. Contact an administrator." },
            { status: 403 },
          );
        }

        await recordAuditLog({
          actorUserId: user.id,
          action: "auth.login",
          targetType: "user",
          targetId: user.id,
          outcome: "success",
        });

        const token = createSessionToken(user);
        return Response.json({
          token,
          user: toPublicUser(user),
          storageMode: getActiveStorageMode(),
        });
      },
    },
  },
});

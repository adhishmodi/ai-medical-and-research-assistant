import { createFileRoute } from "@tanstack/react-router";
import {
  createSessionToken,
  hashPassword,
  validateEmail,
  validatePassword,
} from "@/lib/platform/auth.server";
import {
  createUser,
  findUserByEmail,
  getActiveStorageMode,
  recordAuditLog,
  toPublicUser,
} from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/auth/register")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { email?: unknown; password?: unknown; displayName?: unknown };
        try {
          body = (await request.json()) as typeof body;
        } catch {
          return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
        }

        const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
        const password = typeof body.password === "string" ? body.password : "";
        const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";

        if (!validateEmail(email)) {
          return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
        }
        if (displayName.length < 2 || displayName.length > 80) {
          return Response.json(
            { error: "Display name must be between 2 and 80 characters." },
            { status: 400 },
          );
        }
        const pwError = validatePassword(password);
        if (pwError) {
          return Response.json({ error: pwError }, { status: 400 });
        }

        const existing = await findUserByEmail(email);
        if (existing) {
          await recordAuditLog({
            actorUserId: null,
            action: "auth.register",
            outcome: "failure",
            metadata: { reason: "duplicate_email" },
          });
          return Response.json(
            { error: "An account with this email address already exists." },
            { status: 409 },
          );
        }

        // Privilege-escalation protection: self-registration ALWAYS receives the 'user' role.
        const user = await createUser({
          email,
          displayName,
          role: "user",
          passwordHash: hashPassword(password),
        });

        await recordAuditLog({
          actorUserId: user.id,
          action: "auth.register",
          targetType: "user",
          targetId: user.id,
          outcome: "success",
        });

        const token = createSessionToken(user);
        return Response.json(
          {
            token,
            user: toPublicUser(user),
            storageMode: getActiveStorageMode(),
          },
          { status: 201 },
        );
      },
    },
  },
});

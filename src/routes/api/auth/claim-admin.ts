import { createFileRoute } from "@tanstack/react-router";
import {
  createSessionToken,
  getAdminBootstrapStatus,
  hashPassword,
  validateEmail,
  validatePassword,
  verifyBootstrapPasscode,
} from "@/lib/platform/auth.server";
import {
  createUser,
  findUserByEmail,
  getActiveStorageMode,
  recordAuditLog,
  toPublicUser,
} from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/auth/claim-admin")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: {
          email?: unknown;
          displayName?: unknown;
          password?: unknown;
          passcode?: unknown;
        };
        try {
          body = (await request.json()) as typeof body;
        } catch {
          return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
        }

        const status = await getAdminBootstrapStatus();

        // If env passcode is configured, always enforce it; otherwise allow one-time claim only when no admin exists.
        if (status.envPasscodeConfigured) {
          const passcode = typeof body.passcode === "string" ? body.passcode : "";
          if (!verifyBootstrapPasscode(passcode)) {
            await recordAuditLog({
              actorUserId: null,
              action: "admin.bootstrap",
              outcome: "failure",
              metadata: { reason: "invalid_passcode" },
            });
            return Response.json(
              { error: "Invalid administrator bootstrap passcode." },
              { status: 403 },
            );
          }
        } else if (!status.canClaimFirstAdmin) {
          return Response.json(
            {
              error:
                "An administrator account already exists. Ask an existing administrator to manage roles.",
            },
            { status: 409 },
          );
        }

        const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
        const displayName =
          typeof body.displayName === "string" ? body.displayName.trim() : "Administrator";
        const password = typeof body.password === "string" ? body.password : "";

        if (!validateEmail(email)) {
          return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
        }
        const pwError = validatePassword(password);
        if (pwError) {
          return Response.json({ error: pwError }, { status: 400 });
        }
        if (displayName.length < 2 || displayName.length > 80) {
          return Response.json(
            { error: "Display name must be between 2 and 80 characters." },
            { status: 400 },
          );
        }

        const existing = await findUserByEmail(email);
        if (existing) {
          return Response.json(
            { error: "An account with this email already exists." },
            { status: 409 },
          );
        }

        const admin = await createUser({
          email,
          displayName,
          role: "admin",
          passwordHash: hashPassword(password),
        });

        await recordAuditLog({
          actorUserId: admin.id,
          action: "admin.bootstrap",
          targetType: "user",
          targetId: admin.id,
          outcome: "success",
        });

        return Response.json(
          {
            token: createSessionToken(admin),
            user: toPublicUser(admin),
            storageMode: getActiveStorageMode(),
          },
          { status: 201 },
        );
      },
    },
  },
});

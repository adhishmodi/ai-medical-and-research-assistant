import { createFileRoute } from "@tanstack/react-router";
import { authErrorResponse, requireAdmin } from "@/lib/platform/auth.server";
import {
  findUserById,
  listAllUsers,
  recordAuditLog,
  updateUser,
  type UserRole,
} from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/admin/users/$id")({
  server: {
    handlers: {
      PATCH: async ({ request, params }) => {
        try {
          const admin = await requireAdmin(request);
          const target = await findUserById(params.id);
          if (!target) {
            return Response.json({ error: "User not found." }, { status: 404 });
          }

          let body: { role?: unknown; isActive?: unknown };
          try {
            body = (await request.json()) as typeof body;
          } catch {
            return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
          }

          const patch: { role?: UserRole; isActive?: boolean } = {};
          if (body.role !== undefined) {
            if (body.role !== "user" && body.role !== "researcher" && body.role !== "admin") {
              return Response.json({ error: "Invalid role specified." }, { status: 400 });
            }
            patch.role = body.role;
          }
          if (body.isActive !== undefined) {
            if (typeof body.isActive !== "boolean") {
              return Response.json({ error: "isActive must be a boolean." }, { status: 400 });
            }
            patch.isActive = body.isActive;
          }

          // Prevent removing or deactivating the last active administrator.
          const removesAdmin =
            target.role === "admin" &&
            target.isActive &&
            ((patch.role && patch.role !== "admin") || patch.isActive === false);
          if (removesAdmin) {
            const allUsers = await listAllUsers();
            const activeAdmins = allUsers.filter((u) => u.role === "admin" && u.isActive);
            if (activeAdmins.length <= 1) {
              return Response.json(
                { error: "Cannot demote or deactivate the last active administrator." },
                { status: 409 },
              );
            }
          }

          const updated = await updateUser(params.id, patch);
          await recordAuditLog({
            actorUserId: admin.id,
            action: "admin.user.update",
            targetType: "user",
            targetId: params.id,
            outcome: "success",
            metadata: {
              ...(patch.role ? { role: patch.role } : {}),
              ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
            },
          });

          return Response.json({ user: updated });
        } catch (error) {
          return authErrorResponse(error);
        }
      },
    },
  },
});

import { createFileRoute } from "@tanstack/react-router";
import { authErrorResponse, requireAuth } from "@/lib/platform/auth.server";
import {
  extractDocumentContent,
  MAX_DOCUMENT_BYTES,
  validateUploadFile,
} from "@/lib/platform/documents.server";
import {
  createDocumentWithChunks,
  listDocumentsForUser,
  recordAuditLog,
} from "@/lib/platform/store.server";

export const Route = createFileRoute("/api/documents/")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const user = await requireAuth(request);
          const documents = await listDocumentsForUser(user.id);
          return Response.json({
            documents,
            limits: {
              maxBytes: MAX_DOCUMENT_BYTES,
              allowedExtensions: [".pdf", ".txt", ".md"],
            },
          });
        } catch (error) {
          return authErrorResponse(error);
        }
      },
      POST: async ({ request }) => {
        try {
          const user = await requireAuth(request);
          let formData: FormData;
          try {
            formData = await request.formData();
          } catch {
            return Response.json(
              { error: "Expected multipart/form-data upload." },
              { status: 400 },
            );
          }

          const file = formData.get("file");
          if (!(file instanceof File)) {
            return Response.json({ error: "No file was provided." }, { status: 400 });
          }

          let validated: { safeName: string; ext: ".pdf" | ".txt" | ".md" };
          try {
            validated = validateUploadFile({
              name: file.name,
              size: file.size,
              type: file.type,
            });
          } catch (err) {
            return Response.json(
              { error: err instanceof Error ? err.message : "Invalid file upload." },
              { status: 400 },
            );
          }

          const bytes = new Uint8Array(await file.arrayBuffer());
          let extracted: Awaited<ReturnType<typeof extractDocumentContent>>;
          try {
            extracted = await extractDocumentContent(bytes, validated.ext);
          } catch (err) {
            await recordAuditLog({
              actorUserId: user.id,
              action: "document.upload",
              outcome: "failure",
              metadata: { ext: validated.ext, sizeBytes: file.size },
            });
            return Response.json(
              { error: err instanceof Error ? err.message : "Failed to extract document text." },
              { status: 422 },
            );
          }

          const doc = await createDocumentWithChunks(
            {
              userId: user.id,
              filename: validated.safeName,
              mimeType:
                validated.ext === ".pdf"
                  ? "application/pdf"
                  : validated.ext === ".md"
                    ? "text/markdown"
                    : "text/plain",
              sizeBytes: file.size,
              pageCount: extracted.pageCount,
              wordCount: extracted.wordCount,
              charCount: extracted.charCount,
              status: "ready",
              errorMessage: null,
              summary: null,
              contentHash: extracted.contentHash,
            },
            extracted.chunks,
          );

          await recordAuditLog({
            actorUserId: user.id,
            action: "document.upload",
            targetType: "document",
            targetId: doc.id,
            outcome: "success",
            metadata: {
              ext: validated.ext,
              sizeBytes: file.size,
              chunkCount: extracted.chunks.length,
            },
          });

          return Response.json({ document: doc }, { status: 201 });
        } catch (error) {
          return authErrorResponse(error);
        }
      },
    },
  },
});

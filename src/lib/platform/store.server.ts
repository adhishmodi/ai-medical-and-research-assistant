import type { FullAssistantResult } from "@/lib/assistant-core.server";

export type UserRole = "user" | "researcher" | "admin";

export type StoredUser = {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  passwordHash: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PublicUser = Omit<StoredUser, "passwordHash">;

export type StoredConversation = {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type StoredMessage = {
  id: string;
  conversationId: string;
  role: "user" | "assistant" | "system";
  content: string;
  answer?: FullAssistantResult | null;
  routeCategory?: string | null;
  providerLabel?: string | null;
  createdAt: string;
};

export type ConversationWithMessages = StoredConversation & {
  messages: StoredMessage[];
};

export type DocumentSummary = {
  title: string;
  executiveSummary: string;
  keyFindings: string[];
  methodsOrDesign: string[];
  limitations: string[];
  clinicalRelevance: string;
  providerLabel: string;
};

export type StoredDocument = {
  id: string;
  userId: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  pageCount: number | null;
  wordCount: number;
  charCount: number;
  chunkCount: number;
  status: "processing" | "ready" | "failed";
  errorMessage: string | null;
  summary: DocumentSummary | null;
  contentHash: string;
  createdAt: string;
  updatedAt: string;
};

export type StoredDocumentChunk = {
  id: string;
  documentId: string;
  chunkIndex: number;
  content: string;
};

export type AuditLogEntry = {
  id: string;
  actorUserId: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  outcome: "success" | "failure";
  metadata: Record<string, string | number | boolean | null> | null;
  createdAt: string;
};

export type StorageMode = "supabase" | "memory";

type MemoryDb = {
  users: Map<string, StoredUser>;
  conversations: Map<string, StoredConversation>;
  messages: Map<string, StoredMessage[]>;
  documents: Map<string, StoredDocument>;
  documentChunks: Map<string, StoredDocumentChunk[]>;
  auditLogs: AuditLogEntry[];
};

const globalStore = globalThis as typeof globalThis & { __cp2MemoryDb?: MemoryDb };

function getMemoryDb(): MemoryDb {
  if (!globalStore.__cp2MemoryDb) {
    globalStore.__cp2MemoryDb = {
      users: new Map(),
      conversations: new Map(),
      messages: new Map(),
      documents: new Map(),
      documentChunks: new Map(),
      auditLogs: [],
    };
  }
  return globalStore.__cp2MemoryDb;
}

export function resetMemoryStoreForTests(): void {
  globalStore.__cp2MemoryDb = {
    users: new Map(),
    conversations: new Map(),
    messages: new Map(),
    documents: new Map(),
    documentChunks: new Map(),
    auditLogs: [],
  };
}

export function toPublicUser(user: StoredUser): PublicUser {
  const { passwordHash: _omitted, ...pub } = user;
  return pub;
}

export function getStorageMode(): StorageMode {
  return getSupabaseConfig() ? "supabase" : "memory";
}

function getSupabaseConfig(): { url: string; secretKey: string } | null {
  const url = process.env["SUPABASE_URL"]?.trim();
  const secretKey = process.env["SUPABASE_SECRET_KEY"]?.trim();
  if (!url || !secretKey) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (parsed.username || parsed.password || !parsed.hostname) return null;
  } catch {
    return null;
  }
  return { url: url.replace(/\/$/, ""), secretKey };
}

async function sbFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const config = getSupabaseConfig();
  if (!config) throw new Error("Supabase is not configured.");
  const headers = new Headers(init.headers);
  headers.set("apikey", config.secretKey);
  headers.set("Authorization", `Bearer ${config.secretKey}`);
  headers.set("Content-Type", "application/json");
  return fetch(`${config.url}/rest/v1/${path}`, { ...init, headers });
}

function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
}

// Track whether Supabase CP2 tables are actually migrated; if PostgREST returns 404/PGRST205
// or Supabase is not validly configured/reachable, fall back cleanly to in-memory for the session.
let supabaseTablesUnavailable = false;

function shouldUseSupabaseTables(): boolean {
  return getStorageMode() === "supabase" && !supabaseTablesUnavailable;
}

async function trySupabase<T>(
  operation: () => Promise<T>,
  fallback: () => T | Promise<T>,
): Promise<T> {
  if (!shouldUseSupabaseTables()) return fallback();
  try {
    return await operation();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (
      msg.includes("404") ||
      msg.includes("PGRST205") ||
      msg.includes("relation") ||
      msg.includes("not configured")
    ) {
      supabaseTablesUnavailable = true;
      console.warn(
        "Supabase CP2 tables are not yet migrated or configured; using in-memory store until migration 202612210001_cp2_platform.sql is applied.",
      );
      return fallback();
    }
    throw err;
  }
}

export function getActiveStorageMode(): StorageMode {
  return shouldUseSupabaseTables() ? "supabase" : "memory";
}

// --- Users ---

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  return trySupabase(
    async () => {
      const params = new URLSearchParams({
        select: "id,email,display_name,role,password_hash,is_active,created_at,updated_at",
        email: `eq.${normalized}`,
        limit: "1",
      });
      const res = await sbFetch(`app_users?${params}`);
      if (!res.ok) throw new Error(`Supabase user lookup returned ${res.status}`);
      const rows = (await res.json()) as Array<{
        id: string;
        email: string;
        display_name: string;
        role: UserRole;
        password_hash: string;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      const r = rows[0];
      if (!r) return null;
      return {
        id: r.id,
        email: r.email,
        displayName: r.display_name,
        role: r.role,
        passwordHash: r.password_hash,
        isActive: r.is_active,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      };
    },
    () => {
      for (const user of getMemoryDb().users.values()) {
        if (user.email === normalized) return user;
      }
      return null;
    },
  );
}

export async function findUserById(id: string): Promise<StoredUser | null> {
  return trySupabase(
    async () => {
      const params = new URLSearchParams({
        select: "id,email,display_name,role,password_hash,is_active,created_at,updated_at",
        id: `eq.${id}`,
        limit: "1",
      });
      const res = await sbFetch(`app_users?${params}`);
      if (!res.ok) throw new Error(`Supabase user lookup returned ${res.status}`);
      const rows = (await res.json()) as Array<{
        id: string;
        email: string;
        display_name: string;
        role: UserRole;
        password_hash: string;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      const r = rows[0];
      if (!r) return null;
      return {
        id: r.id,
        email: r.email,
        displayName: r.display_name,
        role: r.role,
        passwordHash: r.password_hash,
        isActive: r.is_active,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      };
    },
    () => getMemoryDb().users.get(id) ?? null,
  );
}

export async function listAllUsers(): Promise<PublicUser[]> {
  return trySupabase(
    async () => {
      const params = new URLSearchParams({
        select: "id,email,display_name,role,is_active,created_at,updated_at",
        order: "created_at.desc",
      });
      const res = await sbFetch(`app_users?${params}`);
      if (!res.ok) throw new Error(`Supabase users list returned ${res.status}`);
      const rows = (await res.json()) as Array<{
        id: string;
        email: string;
        display_name: string;
        role: UserRole;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      return rows.map((r) => ({
        id: r.id,
        email: r.email,
        displayName: r.display_name,
        role: r.role,
        isActive: r.is_active,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));
    },
    () =>
      [...getMemoryDb().users.values()]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(toPublicUser),
  );
}

export async function hasAdminUser(): Promise<boolean> {
  const users = await listAllUsers();
  return users.some((u) => u.role === "admin" && u.isActive);
}

export async function createUser(input: {
  email: string;
  displayName: string;
  role: UserRole;
  passwordHash: string;
}): Promise<StoredUser> {
  const now = new Date().toISOString();
  const user: StoredUser = {
    id: generateId("usr"),
    email: input.email.trim().toLowerCase(),
    displayName: input.displayName.trim(),
    role: input.role,
    passwordHash: input.passwordHash,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };

  return trySupabase(
    async () => {
      const res = await sbFetch("app_users", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          id: user.id,
          email: user.email,
          display_name: user.displayName,
          role: user.role,
          password_hash: user.passwordHash,
          is_active: user.isActive,
          created_at: user.createdAt,
          updated_at: user.updatedAt,
        }),
      });
      if (!res.ok) throw new Error(`Supabase create user returned ${res.status}`);
      return user;
    },
    () => {
      getMemoryDb().users.set(user.id, user);
      return user;
    },
  );
}

export async function updateUser(
  id: string,
  patch: Partial<Pick<StoredUser, "role" | "isActive" | "displayName">>,
): Promise<PublicUser | null> {
  const now = new Date().toISOString();
  return trySupabase(
    async () => {
      const body: Record<string, unknown> = { updated_at: now };
      if (patch.role !== undefined) body["role"] = patch.role;
      if (patch.isActive !== undefined) body["is_active"] = patch.isActive;
      if (patch.displayName !== undefined) body["display_name"] = patch.displayName.trim();
      const params = new URLSearchParams({ id: `eq.${id}` });
      const res = await sbFetch(`app_users?${params}`, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`Supabase update user returned ${res.status}`);
      const rows = (await res.json()) as Array<{
        id: string;
        email: string;
        display_name: string;
        role: UserRole;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      const r = rows[0];
      if (!r) return null;
      return {
        id: r.id,
        email: r.email,
        displayName: r.display_name,
        role: r.role,
        isActive: r.is_active,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      };
    },
    () => {
      const existing = getMemoryDb().users.get(id);
      if (!existing) return null;
      const updated: StoredUser = {
        ...existing,
        ...(patch.role !== undefined ? { role: patch.role } : {}),
        ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
        ...(patch.displayName !== undefined ? { displayName: patch.displayName.trim() } : {}),
        updatedAt: now,
      };
      getMemoryDb().users.set(id, updated);
      return toPublicUser(updated);
    },
  );
}

// --- Conversations & Messages ---

export async function listConversationsForUser(
  userId: string,
): Promise<ConversationWithMessages[]> {
  return trySupabase(
    async () => {
      const convParams = new URLSearchParams({
        select: "id,user_id,title,created_at,updated_at",
        user_id: `eq.${userId}`,
        order: "updated_at.desc",
        limit: "100",
      });
      const convRes = await sbFetch(`conversations?${convParams}`);
      if (!convRes.ok) throw new Error(`Supabase conversations list returned ${convRes.status}`);
      const convRows = (await convRes.json()) as Array<{
        id: string;
        user_id: string;
        title: string;
        created_at: string;
        updated_at: string;
      }>;
      const results: ConversationWithMessages[] = [];
      for (const c of convRows) {
        const msgParams = new URLSearchParams({
          select:
            "id,conversation_id,role,content,answer_json,route_category,provider_label,created_at",
          conversation_id: `eq.${c.id}`,
          order: "created_at.asc",
        });
        const msgRes = await sbFetch(`conversation_messages?${msgParams}`);
        const msgRows = msgRes.ok
          ? ((await msgRes.json()) as Array<{
              id: string;
              conversation_id: string;
              role: "user" | "assistant" | "system";
              content: string;
              answer_json?: FullAssistantResult | null;
              route_category?: string | null;
              provider_label?: string | null;
              created_at: string;
            }>)
          : [];
        results.push({
          id: c.id,
          userId: c.user_id,
          title: c.title,
          createdAt: c.created_at,
          updatedAt: c.updated_at,
          messages: msgRows.map((m) => ({
            id: m.id,
            conversationId: m.conversation_id,
            role: m.role,
            content: m.content,
            answer: m.answer_json ?? null,
            routeCategory: m.route_category ?? null,
            providerLabel: m.provider_label ?? null,
            createdAt: m.created_at,
          })),
        });
      }
      return results;
    },
    () => {
      const db = getMemoryDb();
      return [...db.conversations.values()]
        .filter((c) => c.userId === userId)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map((c) => ({ ...c, messages: db.messages.get(c.id) ?? [] }));
    },
  );
}

export async function getConversationById(id: string): Promise<ConversationWithMessages | null> {
  return trySupabase(
    async () => {
      const convParams = new URLSearchParams({
        select: "id,user_id,title,created_at,updated_at",
        id: `eq.${id}`,
        limit: "1",
      });
      const convRes = await sbFetch(`conversations?${convParams}`);
      if (!convRes.ok) throw new Error(`Supabase conversation lookup returned ${convRes.status}`);
      const convRows = (await convRes.json()) as Array<{
        id: string;
        user_id: string;
        title: string;
        created_at: string;
        updated_at: string;
      }>;
      const c = convRows[0];
      if (!c) return null;
      const msgParams = new URLSearchParams({
        select:
          "id,conversation_id,role,content,answer_json,route_category,provider_label,created_at",
        conversation_id: `eq.${c.id}`,
        order: "created_at.asc",
      });
      const msgRes = await sbFetch(`conversation_messages?${msgParams}`);
      const msgRows = msgRes.ok
        ? ((await msgRes.json()) as Array<{
            id: string;
            conversation_id: string;
            role: "user" | "assistant" | "system";
            content: string;
            answer_json?: FullAssistantResult | null;
            route_category?: string | null;
            provider_label?: string | null;
            created_at: string;
          }>)
        : [];
      return {
        id: c.id,
        userId: c.user_id,
        title: c.title,
        createdAt: c.created_at,
        updatedAt: c.updated_at,
        messages: msgRows.map((m) => ({
          id: m.id,
          conversationId: m.conversation_id,
          role: m.role,
          content: m.content,
          answer: m.answer_json ?? null,
          routeCategory: m.route_category ?? null,
          providerLabel: m.provider_label ?? null,
          createdAt: m.created_at,
        })),
      };
    },
    () => {
      const db = getMemoryDb();
      const conv = db.conversations.get(id);
      if (!conv) return null;
      return { ...conv, messages: db.messages.get(id) ?? [] };
    },
  );
}

export async function saveConversationRecord(input: {
  id?: string;
  userId: string;
  title: string;
  messages: Array<{
    role: "user" | "assistant" | "system";
    content: string;
    answer?: FullAssistantResult | null;
    routeCategory?: string | null;
    providerLabel?: string | null;
  }>;
}): Promise<ConversationWithMessages> {
  const now = new Date().toISOString();
  const id = input.id?.trim() || generateId("conv");
  const title = input.title.trim().slice(0, 140) || "Research conversation";
  const messages: StoredMessage[] = input.messages.map((m, idx) => ({
    id: generateId(`msg${idx}`),
    conversationId: id,
    role: m.role,
    content: m.content,
    answer: m.answer ?? null,
    routeCategory: m.routeCategory ?? null,
    providerLabel: m.providerLabel ?? null,
    createdAt: new Date(Date.now() + idx).toISOString(),
  }));

  return trySupabase(
    async () => {
      const convRes = await sbFetch("conversations?on_conflict=id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=representation" },
        body: JSON.stringify({
          id,
          user_id: input.userId,
          title,
          updated_at: now,
        }),
      });
      if (!convRes.ok) throw new Error(`Supabase conversation save returned ${convRes.status}`);

      await sbFetch(
        `conversation_messages?${new URLSearchParams({ conversation_id: `eq.${id}` })}`,
        {
          method: "DELETE",
        },
      );

      if (messages.length > 0) {
        const msgRes = await sbFetch("conversation_messages", {
          method: "POST",
          body: JSON.stringify(
            messages.map((m) => ({
              id: m.id,
              conversation_id: m.conversationId,
              role: m.role,
              content: m.content,
              answer_json: m.answer ?? null,
              route_category: m.routeCategory ?? null,
              provider_label: m.providerLabel ?? null,
              created_at: m.createdAt,
            })),
          ),
        });
        if (!msgRes.ok) throw new Error(`Supabase message save returned ${msgRes.status}`);
      }

      return { id, userId: input.userId, title, createdAt: now, updatedAt: now, messages };
    },
    () => {
      const db = getMemoryDb();
      const existing = db.conversations.get(id);
      const conv: StoredConversation = {
        id,
        userId: input.userId,
        title,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      db.conversations.set(id, conv);
      db.messages.set(id, messages);
      return { ...conv, messages };
    },
  );
}

export async function renameConversation(
  id: string,
  title: string,
): Promise<StoredConversation | null> {
  const now = new Date().toISOString();
  const cleanTitle = title.trim().slice(0, 140);
  if (!cleanTitle) return null;

  return trySupabase(
    async () => {
      const params = new URLSearchParams({ id: `eq.${id}` });
      const res = await sbFetch(`conversations?${params}`, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ title: cleanTitle, updated_at: now }),
      });
      if (!res.ok) throw new Error(`Supabase rename conversation returned ${res.status}`);
      const rows = (await res.json()) as Array<{
        id: string;
        user_id: string;
        title: string;
        created_at: string;
        updated_at: string;
      }>;
      const c = rows[0];
      if (!c) return null;
      return {
        id: c.id,
        userId: c.user_id,
        title: c.title,
        createdAt: c.created_at,
        updatedAt: c.updated_at,
      };
    },
    () => {
      const db = getMemoryDb();
      const existing = db.conversations.get(id);
      if (!existing) return null;
      const updated = { ...existing, title: cleanTitle, updatedAt: now };
      db.conversations.set(id, updated);
      return updated;
    },
  );
}

export async function deleteConversation(id: string): Promise<boolean> {
  return trySupabase(
    async () => {
      const res = await sbFetch(`conversations?${new URLSearchParams({ id: `eq.${id}` })}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`Supabase delete conversation returned ${res.status}`);
      return true;
    },
    () => {
      const db = getMemoryDb();
      db.messages.delete(id);
      return db.conversations.delete(id);
    },
  );
}

// --- Uploaded Documents ---

export async function listDocumentsForUser(userId: string): Promise<StoredDocument[]> {
  return trySupabase(
    async () => {
      const params = new URLSearchParams({
        select:
          "id,user_id,filename,mime_type,size_bytes,page_count,word_count,char_count,status,error_message,summary_json,content_hash,created_at,updated_at",
        user_id: `eq.${userId}`,
        order: "created_at.desc",
        limit: "100",
      });
      const res = await sbFetch(`uploaded_documents?${params}`);
      if (!res.ok) throw new Error(`Supabase list documents returned ${res.status}`);
      const rows = (await res.json()) as Array<{
        id: string;
        user_id: string;
        filename: string;
        mime_type: string;
        size_bytes: number;
        page_count: number | null;
        word_count: number;
        char_count: number;
        status: "processing" | "ready" | "failed";
        error_message: string | null;
        summary_json: DocumentSummary | null;
        content_hash: string;
        created_at: string;
        updated_at: string;
      }>;
      return rows.map((r) => ({
        id: r.id,
        userId: r.user_id,
        filename: r.filename,
        mimeType: r.mime_type,
        sizeBytes: r.size_bytes,
        pageCount: r.page_count,
        wordCount: r.word_count,
        charCount: r.char_count,
        chunkCount: 0,
        status: r.status,
        errorMessage: r.error_message,
        summary: r.summary_json,
        contentHash: r.content_hash,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));
    },
    () =>
      [...getMemoryDb().documents.values()]
        .filter((d) => d.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
}

export async function getDocumentById(id: string): Promise<StoredDocument | null> {
  return trySupabase(
    async () => {
      const params = new URLSearchParams({
        select:
          "id,user_id,filename,mime_type,size_bytes,page_count,word_count,char_count,status,error_message,summary_json,content_hash,created_at,updated_at",
        id: `eq.${id}`,
        limit: "1",
      });
      const res = await sbFetch(`uploaded_documents?${params}`);
      if (!res.ok) throw new Error(`Supabase get document returned ${res.status}`);
      const rows = (await res.json()) as Array<{
        id: string;
        user_id: string;
        filename: string;
        mime_type: string;
        size_bytes: number;
        page_count: number | null;
        word_count: number;
        char_count: number;
        status: "processing" | "ready" | "failed";
        error_message: string | null;
        summary_json: DocumentSummary | null;
        content_hash: string;
        created_at: string;
        updated_at: string;
      }>;
      const r = rows[0];
      if (!r) return null;
      const chunks = await getDocumentChunks(r.id);
      return {
        id: r.id,
        userId: r.user_id,
        filename: r.filename,
        mimeType: r.mime_type,
        sizeBytes: r.size_bytes,
        pageCount: r.page_count,
        wordCount: r.word_count,
        charCount: r.char_count,
        chunkCount: chunks.length,
        status: r.status,
        errorMessage: r.error_message,
        summary: r.summary_json,
        contentHash: r.content_hash,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      };
    },
    () => getMemoryDb().documents.get(id) ?? null,
  );
}

export async function createDocumentWithChunks(
  input: Omit<StoredDocument, "id" | "chunkCount" | "createdAt" | "updatedAt">,
  chunks: Array<{ chunkIndex: number; content: string }>,
): Promise<StoredDocument> {
  const now = new Date().toISOString();
  const id = generateId("doc");
  const doc: StoredDocument = {
    ...input,
    id,
    chunkCount: chunks.length,
    createdAt: now,
    updatedAt: now,
  };
  const storedChunks: StoredDocumentChunk[] = chunks.map((chunk) => ({
    id: generateId(`dchk${chunk.chunkIndex}`),
    documentId: id,
    chunkIndex: chunk.chunkIndex,
    content: chunk.content,
  }));

  return trySupabase(
    async () => {
      const res = await sbFetch("uploaded_documents", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          id: doc.id,
          user_id: doc.userId,
          filename: doc.filename,
          mime_type: doc.mimeType,
          size_bytes: doc.sizeBytes,
          page_count: doc.pageCount,
          word_count: doc.wordCount,
          char_count: doc.charCount,
          status: doc.status,
          error_message: doc.errorMessage,
          summary_json: doc.summary,
          content_hash: doc.contentHash,
          created_at: doc.createdAt,
          updated_at: doc.updatedAt,
        }),
      });
      if (!res.ok) throw new Error(`Supabase document insert returned ${res.status}`);

      if (storedChunks.length > 0) {
        const chkRes = await sbFetch("uploaded_document_chunks", {
          method: "POST",
          body: JSON.stringify(
            storedChunks.map((c) => ({
              id: c.id,
              document_id: c.documentId,
              chunk_index: c.chunkIndex,
              content: c.content,
            })),
          ),
        });
        if (!chkRes.ok)
          throw new Error(`Supabase document chunks insert returned ${chkRes.status}`);
      }
      return doc;
    },
    () => {
      const db = getMemoryDb();
      db.documents.set(doc.id, doc);
      db.documentChunks.set(doc.id, storedChunks);
      return doc;
    },
  );
}

export async function getDocumentChunks(documentId: string): Promise<StoredDocumentChunk[]> {
  return trySupabase(
    async () => {
      const params = new URLSearchParams({
        select: "id,document_id,chunk_index,content",
        document_id: `eq.${documentId}`,
        order: "chunk_index.asc",
      });
      const res = await sbFetch(`uploaded_document_chunks?${params}`);
      if (!res.ok) throw new Error(`Supabase get chunks returned ${res.status}`);
      const rows = (await res.json()) as Array<{
        id: string;
        document_id: string;
        chunk_index: number;
        content: string;
      }>;
      return rows.map((r) => ({
        id: r.id,
        documentId: r.document_id,
        chunkIndex: r.chunk_index,
        content: r.content,
      }));
    },
    () => getMemoryDb().documentChunks.get(documentId) ?? [],
  );
}

export async function updateDocumentSummary(
  id: string,
  summary: DocumentSummary,
): Promise<StoredDocument | null> {
  const now = new Date().toISOString();
  return trySupabase(
    async () => {
      const params = new URLSearchParams({ id: `eq.${id}` });
      const res = await sbFetch(`uploaded_documents?${params}`, {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ summary_json: summary, updated_at: now }),
      });
      if (!res.ok) throw new Error(`Supabase update summary returned ${res.status}`);
      return getDocumentById(id);
    },
    () => {
      const db = getMemoryDb();
      const existing = db.documents.get(id);
      if (!existing) return null;
      const updated = { ...existing, summary, updatedAt: now };
      db.documents.set(id, updated);
      return updated;
    },
  );
}

export async function deleteDocument(id: string): Promise<boolean> {
  return trySupabase(
    async () => {
      const res = await sbFetch(`uploaded_documents?${new URLSearchParams({ id: `eq.${id}` })}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`Supabase delete document returned ${res.status}`);
      return true;
    },
    () => {
      const db = getMemoryDb();
      db.documentChunks.delete(id);
      return db.documents.delete(id);
    },
  );
}

// --- Audit logs & platform counts ---

export async function recordAuditLog(input: {
  actorUserId: string | null;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  outcome: "success" | "failure";
  metadata?: Record<string, string | number | boolean | null> | null;
}): Promise<void> {
  const entry: AuditLogEntry = {
    id: generateId("aud"),
    actorUserId: input.actorUserId,
    action: input.action,
    targetType: input.targetType ?? null,
    targetId: input.targetId ?? null,
    outcome: input.outcome,
    metadata: input.metadata ?? null,
    createdAt: new Date().toISOString(),
  };

  try {
    await trySupabase(
      async () => {
        await sbFetch("audit_logs", {
          method: "POST",
          body: JSON.stringify({
            id: entry.id,
            actor_user_id: entry.actorUserId,
            action: entry.action,
            target_type: entry.targetType,
            target_id: entry.targetId,
            outcome: entry.outcome,
            metadata_json: entry.metadata,
            created_at: entry.createdAt,
          }),
        });
      },
      () => {
        const db = getMemoryDb();
        db.auditLogs.unshift(entry);
        if (db.auditLogs.length > 200) db.auditLogs.length = 200;
      },
    );
  } catch (err) {
    console.warn("Audit log write skipped:", err instanceof Error ? err.message : err);
  }
}

export async function listAuditLogs(limit = 50): Promise<AuditLogEntry[]> {
  return trySupabase(
    async () => {
      const params = new URLSearchParams({
        select: "id,actor_user_id,action,target_type,target_id,outcome,metadata_json,created_at",
        order: "created_at.desc",
        limit: String(Math.min(Math.max(limit, 1), 100)),
      });
      const res = await sbFetch(`audit_logs?${params}`);
      if (!res.ok) throw new Error(`Supabase audit logs returned ${res.status}`);
      const rows = (await res.json()) as Array<{
        id: string;
        actor_user_id: string | null;
        action: string;
        target_type: string | null;
        target_id: string | null;
        outcome: "success" | "failure";
        metadata_json: Record<string, string | number | boolean | null> | null;
        created_at: string;
      }>;
      return rows.map((r) => ({
        id: r.id,
        actorUserId: r.actor_user_id,
        action: r.action,
        targetType: r.target_type,
        targetId: r.target_id,
        outcome: r.outcome,
        metadata: r.metadata_json,
        createdAt: r.created_at,
      }));
    },
    () => getMemoryDb().auditLogs.slice(0, Math.min(Math.max(limit, 1), 100)),
  );
}

export async function getPlatformCounts(): Promise<{
  users: number;
  activeUsers: number;
  admins: number;
  conversations: number;
  documents: number;
  auditEvents: number;
}> {
  const users = await listAllUsers();
  const activeUsers = users.filter((u) => u.isActive).length;
  const admins = users.filter((u) => u.role === "admin" && u.isActive).length;

  const counts = await trySupabase(
    async () => {
      const headCount = async (table: string) => {
        const res = await sbFetch(`${table}?select=id`, {
          headers: { Prefer: "count=exact", Range: "0-0" },
        });
        const range = res.headers.get("content-range") ?? "";
        const match = range.match(/\/(\d+)$/);
        return match ? Number(match[1]) : 0;
      };
      const [conversations, documents, auditEvents] = await Promise.all([
        headCount("conversations"),
        headCount("uploaded_documents"),
        headCount("audit_logs"),
      ]);
      return { conversations, documents, auditEvents };
    },
    () => {
      const db = getMemoryDb();
      return {
        conversations: db.conversations.size,
        documents: db.documents.size,
        auditEvents: db.auditLogs.length,
      };
    },
  );

  return {
    users: users.length,
    activeUsers,
    admins,
    ...counts,
  };
}

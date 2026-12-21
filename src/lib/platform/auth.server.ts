import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import {
  findUserById,
  hasAdminUser,
  type PublicUser,
  type UserRole,
  toPublicUser,
} from "./store.server";

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const globalAuth = globalThis as typeof globalThis & { __cp2TokenSecret?: string };

function getTokenSecret(): string {
  const envSecret = process.env["AUTH_TOKEN_SECRET"]?.trim();
  if (envSecret && envSecret.length >= 16) return envSecret;
  if (!globalAuth.__cp2TokenSecret) {
    globalAuth.__cp2TokenSecret = randomBytes(32).toString("hex");
  }
  return globalAuth.__cp2TokenSecret;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const derived = scryptSync(password, salt, 64);
    const storedBuf = Buffer.from(hexHash, "hex");
    if (derived.length !== storedBuf.length) return false;
    return timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

type TokenPayload = {
  sub: string;
  role: UserRole;
  exp: number;
};

export function createSessionToken(user: { id: string; role: UserRole }): string {
  const payload: TokenPayload = {
    sub: user.id,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = createHmac("sha256", getTokenSecret())
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const encodedPayload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!encodedPayload || !signature) return null;

  const expected = createHmac("sha256", getTokenSecret())
    .update(encodedPayload)
    .digest("base64url");

  try {
    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as TokenPayload;
    if (
      typeof parsed.sub !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }
    if (parsed.role !== "user" && parsed.role !== "researcher" && parsed.role !== "admin") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization") ?? request.headers.get("Authorization");
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

export async function getSessionUser(request: Request): Promise<PublicUser | null> {
  const token = extractBearerToken(request);
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;
  const user = await findUserById(payload.sub);
  if (!user || !user.isActive) return null;
  return toPublicUser(user);
}

export class HttpAuthError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function requireAuth(request: Request): Promise<PublicUser> {
  const user = await getSessionUser(request);
  if (!user) {
    throw new HttpAuthError(401, "Authentication required. Please sign in to continue.");
  }
  return user;
}

export async function requireAdmin(request: Request): Promise<PublicUser> {
  const user = await requireAuth(request);
  if (user.role !== "admin") {
    throw new HttpAuthError(403, "Administrator access is required for this action.");
  }
  return user;
}

export async function getAdminBootstrapStatus(): Promise<{
  hasAdmin: boolean;
  envPasscodeConfigured: boolean;
  canClaimFirstAdmin: boolean;
}> {
  const hasAdmin = await hasAdminUser();
  const envPasscodeConfigured = Boolean(process.env["ADMIN_BOOTSTRAP_PASSCODE"]?.trim());
  return {
    hasAdmin,
    envPasscodeConfigured,
    canClaimFirstAdmin: !hasAdmin && !envPasscodeConfigured,
  };
}

export function verifyBootstrapPasscode(candidate: string): boolean {
  const configured = process.env["ADMIN_BOOTSTRAP_PASSCODE"]?.trim();
  if (!configured) return false;
  const a = Buffer.from(candidate, "utf8");
  const b = Buffer.from(configured, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters long.";
  if (password.length > 128) return "Password must be 128 characters or fewer.";
  return null;
}

export function authErrorResponse(error: unknown): Response {
  if (error instanceof HttpAuthError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  console.error(error);
  return Response.json({ error: "Internal server error." }, { status: 500 });
}

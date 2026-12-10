import crypto from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "oussama_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSession {
  email: string;
  iat: number;
  exp: number;
}

function getAllowedEmails(): string[] {
  const raw = process.env.ADMIN_ALLOWED_EMAILS || "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) return null;
  return secret;
}

export function isAdminAuthConfigured(): boolean {
  const emails = getAllowedEmails();
  const secret = getSessionSecret();
  const hasPassword = Boolean(
    process.env.ADMIN_PASSWORD_HASH?.trim() ||
      process.env.ADMIN_PASSWORD?.trim()
  );
  return emails.length > 0 && Boolean(secret) && hasPassword;
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
}

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyPassword(password: string): boolean {
  const hash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (hash) {
    const separator = hash.includes(":") ? ":" : "$";
    const parts = hash.split(separator);
    if (parts.length !== 3 || parts[0] !== "scrypt") {
      return false;
    }
    const [, salt, expectedHex] = parts;
    const derived = crypto.scryptSync(password, salt, 64).toString("hex");
    return timingSafeEqualString(derived, expectedHex);
  }

  const plain = process.env.ADMIN_PASSWORD?.trim();
  if (plain && process.env.NODE_ENV !== "production") {
    const hashA = crypto.createHash("sha256").update(password).digest("hex");
    const hashB = crypto.createHash("sha256").update(plain).digest("hex");
    return timingSafeEqualString(hashA, hashB);
  }

  return false;
}

export function verifyAdminCredentials(
  email: string,
  password: string
): { ok: boolean; email?: string; error?: string } {
  if (!isAdminAuthConfigured()) {
    return {
      ok: false,
      error:
        "Admin authentication is not configured. Set ADMIN_ALLOWED_EMAILS, ADMIN_SESSION_SECRET, and ADMIN_PASSWORD_HASH in your environment.",
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const allowed = getAllowedEmails();
  const isAllowlisted = allowed.some((e) =>
    timingSafeEqualString(e, normalizedEmail)
  );
  const passwordValid = verifyPassword(password);

  if (!isAllowlisted || !passwordValid) {
    return { ok: false, error: "Invalid email or password." };
  }

  return { ok: true, email: normalizedEmail };
}

export function createSessionToken(email: string): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET is not configured.");
  }

  const now = Math.floor(Date.now() / 1000);
  const payload: AdminSession = {
    email: email.trim().toLowerCase(),
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  const expectedSig = signPayload(payloadB64, secret);

  if (!timingSafeEqualString(providedSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as AdminSession;

    if (!parsed.email || typeof parsed.exp !== "number") {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);
    if (parsed.exp <= now) {
      return null;
    }

    const allowed = getAllowedEmails();
    if (!allowed.includes(parsed.email.toLowerCase())) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function setAdminSessionCookie(email: string): Promise<void> {
  const token = createSessionToken(email);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "lucids_admin_session";
export const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

/** Returns the trimmed admin secret from the environment. */
export function getAdminSecret(): string {
  return (process.env.GUESTBOOK_ADMIN_SECRET || "").trim();
}

/** Returns true when the admin moderation secret is configured. */
export function isAdminConfigured(): boolean {
  return getAdminSecret().length > 0;
}

function sha256Digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Constant-time check of a candidate secret against GUESTBOOK_ADMIN_SECRET. */
export function verifyAdminSecret(candidate: string): boolean {
  const secret = getAdminSecret();
  if (!secret || !candidate.trim()) return false;
  return timingSafeEqual(sha256Digest(candidate.trim()), sha256Digest(secret));
}

function signExpiration(expMs: number, secret: string): string {
  return createHmac("sha256", secret).update(String(expMs), "utf8").digest("hex");
}

/** Creates an HMAC-signed session token valid for ADMIN_SESSION_TTL_MS. */
export function createAdminSessionToken(): string {
  const secret = getAdminSecret();
  if (!secret) {
    throw new Error("GUESTBOOK_ADMIN_SECRET is not configured");
  }
  const expMs = Date.now() + ADMIN_SESSION_TTL_MS;
  const sig = signExpiration(expMs, secret);
  return `${expMs}.${sig}`;
}

/** Verifies an HMAC-signed admin session cookie value. */
export function verifyAdminSessionToken(token: string | undefined): boolean {
  const secret = getAdminSecret();
  if (!secret || !token) return false;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return false;

  const expStr = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!/^\d+$/.test(expStr) || !sig) return false;

  const expMs = Number(expStr);
  if (!Number.isFinite(expMs) || expMs <= Date.now()) return false;

  const expectedSig = signExpiration(expMs, secret);
  return timingSafeEqual(sha256Digest(sig), sha256Digest(expectedSig));
}

/** Authorizes either a Bearer secret header or a valid HttpOnly admin cookie. */
export function isAdminRequest(req: NextRequest): boolean {
  const authHeader = req.headers.get("authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7);
    if (verifyAdminSecret(bearer)) return true;
  }

  const cookieToken = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(cookieToken);
}

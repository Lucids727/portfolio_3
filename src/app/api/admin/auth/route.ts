import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_TTL_MS,
  createAdminSessionToken,
  isAdminConfigured,
  isAdminRequest,
  verifyAdminSecret,
} from "@/lib/adminAuth";
import { checkRateLimit } from "@/lib/store";

export const dynamic = "force-dynamic";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

export async function GET(req: NextRequest) {
  return NextResponse.json({
    configured: isAdminConfigured(),
    authenticated: isAdminRequest(req),
  });
}

export async function POST(req: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "GUESTBOOK_ADMIN_SECRET is not configured on the server." },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  const allowed = await checkRateLimit(`admin:${ip}`, 10, 15 * 60_000);
  if (!allowed) {
    return NextResponse.json(
      { error: "too many attempts — please wait 15 minutes." },
      { status: 429 }
    );
  }

  let body: { secret?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json payload." }, { status: 400 });
  }

  const secret = typeof body.secret === "string" ? body.secret : "";
  if (!verifyAdminSecret(secret)) {
    return NextResponse.json({ error: "incorrect secret." }, { status: 401 });
  }

  const token = createAdminSessionToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(ADMIN_SESSION_TTL_MS / 1000),
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}

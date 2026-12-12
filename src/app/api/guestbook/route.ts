import { NextRequest, NextResponse } from "next/server";
import { isAdminConfigured, isAdminRequest } from "@/lib/adminAuth";
import { checkMessageClean } from "@/lib/moderation";
import {
  addGuestbookEntry,
  checkRateLimit,
  deleteGuestbookEntry,
  hasRedisStorage,
  listAllGuestbookEntries,
  listGuestbookEntries,
} from "@/lib/store";

export const dynamic = "force-dynamic";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.get("scope") === "admin") {
    if (!isAdminConfigured()) {
      return NextResponse.json(
        { error: "admin moderation secret is not configured." },
        { status: 503 }
      );
    }
    if (!isAdminRequest(req)) {
      return NextResponse.json({ error: "unauthorized." }, { status: 401 });
    }
    const entries = await listAllGuestbookEntries();
    return NextResponse.json({
      entries,
      storage: hasRedisStorage() ? "redis" : "memory",
    });
  }

  const entries = await listGuestbookEntries();
  return NextResponse.json({ entries });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const allowed = await checkRateLimit(ip, 3, 10 * 60_000);
  if (!allowed) {
    return NextResponse.json(
      { error: "too many notes — please wait a few minutes before posting again." },
      { status: 429 }
    );
  }

  let body: { name?: unknown; message?: unknown; drawing?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json payload." }, { status: 400 });
  }

  const rawName = typeof body.name === "string" ? body.name.trim() : "";
  const rawMessage = typeof body.message === "string" ? body.message.trim() : "";
  const rawDrawing = typeof body.drawing === "string" ? body.drawing.trim() : "";

  if (rawName.length > 32) {
    return NextResponse.json({ error: "name must be 32 characters or fewer." }, { status: 400 });
  }
  if (rawMessage.length > 140) {
    return NextResponse.json({ error: "message must be 140 characters or fewer." }, { status: 400 });
  }
  if (!rawMessage && !rawDrawing) {
    return NextResponse.json(
      { error: "write a short note or sketch something before signing." },
      { status: 400 }
    );
  }

  if (rawDrawing) {
    if (!rawDrawing.startsWith("data:image/png;base64,") || rawDrawing.length > 80_000) {
      return NextResponse.json({ error: "invalid drawing data." }, { status: 400 });
    }
  }

  const nameCheck = checkMessageClean(rawName);
  if (!nameCheck.ok) {
    return NextResponse.json({ error: nameCheck.reason }, { status: 400 });
  }
  const msgCheck = checkMessageClean(rawMessage);
  if (!msgCheck.ok) {
    return NextResponse.json({ error: msgCheck.reason }, { status: 400 });
  }

  const entry = {
    id: `gb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: rawName || "anonymous",
    message: rawMessage,
    drawing: rawDrawing || undefined,
    createdAt: Date.now(),
  };

  await addGuestbookEntry(entry);
  return NextResponse.json({ entry }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "admin moderation secret is not configured." },
      { status: 503 }
    );
  }

  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "unauthorized." }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "missing ?id= parameter." }, { status: 400 });
  }

  const deleted = await deleteGuestbookEntry(id);
  if (!deleted) {
    return NextResponse.json({ error: "entry not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, id });
}

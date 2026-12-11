import { NextRequest, NextResponse } from "next/server";
import { getVisitorSnapshot, recordVisitor } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await getVisitorSnapshot();
    return NextResponse.json(snapshot);
  } catch {
    return NextResponse.json({
      hereNow: 1,
      totalToday: 1,
      countries: [{ code: "VN", name: "vietnam", count: 1 }],
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as { sessionId?: string };
    const sessionId =
      typeof body.sessionId === "string" && body.sessionId.trim().length >= 6
        ? body.sessionId.trim().slice(0, 64)
        : "anon-" + Math.random().toString(36).slice(2, 10);

    const country =
      req.headers.get("x-vercel-ip-country") ||
      req.headers.get("cf-ipcountry") ||
      "VN";

    const snapshot = await recordVisitor(sessionId, country);
    return NextResponse.json(snapshot);
  } catch {
    return NextResponse.json({
      hereNow: 1,
      totalToday: 1,
      countries: [{ code: "VN", name: "vietnam", count: 1 }],
    });
  }
}

import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";

export const revalidate = 1800;

export async function GET() {
  const fallback = siteConfig.tiktokStatsFallback;
  const customUrl = process.env.TIKTOK_STATS_API_URL;

  if (customUrl) {
    try {
      const res = await fetch(customUrl, { next: { revalidate: 1800 } });
      if (res.ok) {
        const json = (await res.json()) as {
          followers?: number;
          likes?: number;
          followerCount?: number;
          heartCount?: number;
        };
        const followers = Number(json.followers ?? json.followerCount);
        const likes = Number(json.likes ?? json.heartCount);
        if (Number.isFinite(followers) && Number.isFinite(likes)) {
          return NextResponse.json({ followers, likes, live: true });
        }
      }
    } catch {
      // fall through
    }
  }

  try {
    const res = await fetch("https://www.tiktok.com/@lucids727", {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
      next: { revalidate: 1800 },
    });

    if (res.ok) {
      const html = await res.text();
      const followerMatch = html.match(/"followerCount":(\d+)/);
      const heartMatch =
        html.match(/"heartCount":(\d+)/) || html.match(/"heart":(\d+)/);

      if (followerMatch?.[1] && heartMatch?.[1]) {
        return NextResponse.json({
          followers: Number(followerMatch[1]),
          likes: Number(heartMatch[1]),
          live: true,
        });
      }
    }
  } catch {
    // graceful fallback below
  }

  return NextResponse.json({
    followers: fallback.followers,
    likes: fallback.likes,
    live: false,
  });
}

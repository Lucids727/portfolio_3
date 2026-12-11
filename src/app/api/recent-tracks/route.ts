import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";

export const revalidate = 120;

export interface RecentTrackItem {
  title: string;
  artist: string;
  cover?: string;
  playedAt: string;
  url?: string;
}

function formatAgo(tsSec: number): string {
  const diffMin = Math.max(1, Math.floor((Date.now() / 1000 - tsSec) / 60));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h ago`;
  return `${Math.floor(diffH / 24)}d ago`;
}

export async function GET() {
  const lbUser = process.env.LISTENBRAINZ_USERNAME?.trim();
  const lfmUser = process.env.LASTFM_USERNAME?.trim();
  const lfmKey = process.env.LASTFM_API_KEY?.trim();

  // 1. ListenBrainz (free, zero API key; works with YouTube Music via Web Scrobbler / Pano Scrobbler)
  if (lbUser) {
    try {
      const [playingRes, listensRes] = await Promise.all([
        fetch(
          `https://api.listenbrainz.org/1/user/${encodeURIComponent(lbUser)}/playing-now`,
          { next: { revalidate: 30 } }
        ),
        fetch(
          `https://api.listenbrainz.org/1/user/${encodeURIComponent(lbUser)}/listens?count=4`,
          { next: { revalidate: 120 } }
        ),
      ]);

      let nowPlaying: RecentTrackItem | null = null;
      if (playingRes.ok) {
        const pJson = await playingRes.json();
        const meta = pJson?.payload?.listens?.[0]?.track_metadata;
        if (meta?.track_name) {
          nowPlaying = {
            title: String(meta.track_name),
            artist: String(meta.artist_name || "unknown"),
            playedAt: "now",
          };
        }
      }

      if (listensRes.ok) {
        const lJson = await listensRes.json();
        const rawListens = (lJson?.payload?.listens ?? []) as {
          listened_at?: number;
          track_metadata?: { track_name?: string; artist_name?: string };
        }[];
        const recent: RecentTrackItem[] = rawListens
          .filter((l) => l.track_metadata?.track_name)
          .map((l) => ({
            title: String(l.track_metadata!.track_name),
            artist: String(l.track_metadata!.artist_name || "unknown"),
            playedAt: l.listened_at ? formatAgo(l.listened_at) : "recently",
          }));

        if (recent.length > 0 || nowPlaying) {
          return NextResponse.json({
            source: "listenbrainz",
            live: true,
            nowPlaying,
            recent,
          });
        }
      }
    } catch {
      // fall through
    }
  }

  // 2. Last.fm (free; works with YouTube Music via Web Scrobbler / Pano Scrobbler)
  if (lfmUser && lfmKey) {
    try {
      const res = await fetch(
        `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(
          lfmUser
        )}&api_key=${encodeURIComponent(lfmKey)}&format=json&limit=4`,
        { next: { revalidate: 120 } }
      );
      if (res.ok) {
        const data = await res.json();
        const tracks = (data?.recenttracks?.track ?? []) as {
          name?: string;
          artist?: { "#text"?: string };
          image?: { "#text"?: string; size?: string }[];
          date?: { uts?: string };
          url?: string;
          "@attr"?: { nowplaying?: string };
        }[];

        let nowPlaying: RecentTrackItem | null = null;
        const recent: RecentTrackItem[] = [];

        for (const t of tracks) {
          if (!t.name) continue;
          const img =
            t.image?.find((i) => i.size === "extralarge")?.["#text"] ||
            t.image?.find((i) => i.size === "large")?.["#text"] ||
            undefined;
          const item: RecentTrackItem = {
            title: t.name,
            artist: t.artist?.["#text"] || "unknown",
            cover: img || undefined,
            playedAt: t["@attr"]?.nowplaying === "true"
              ? "now"
              : t.date?.uts
              ? formatAgo(Number(t.date.uts))
              : "recently",
            url: t.url,
          };
          if (t["@attr"]?.nowplaying === "true") {
            nowPlaying = item;
          } else {
            recent.push(item);
          }
        }

        if (recent.length > 0 || nowPlaying) {
          return NextResponse.json({
            source: "lastfm",
            live: true,
            nowPlaying,
            recent: recent.slice(0, 3),
          });
        }
      }
    } catch {
      // fall through
    }
  }

  // 3. Graceful curated fallback
  return NextResponse.json({
    source: "fallback",
    live: false,
    nowPlaying: null,
    recent: siteConfig.recentTracksFallback,
  });
}

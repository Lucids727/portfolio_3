import { NextRequest, NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { isValidMusicTrack } from "@/lib/musicFilter";
import {
  listRecentTracks,
  listTopTracksToday,
  recordRecentTrack,
  type StoredTopTrack,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export interface RecentTrackItem {
  title: string;
  artist: string;
  cover?: string;
  playedAt: string;
  playedAtMs?: number;
  url?: string;
}

function formatAgo(tsSec: number): string {
  const diffMin = Math.max(1, Math.floor((Date.now() / 1000 - tsSec) / 60));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h ago`;
  return `${Math.floor(diffH / 24)}d ago`;
}

function deriveTopFromRecent(items: RecentTrackItem[]): StoredTopTrack[] {
  const counts = new Map<string, StoredTopTrack>();
  for (const item of items) {
    if (!isValidMusicTrack(item.title, item.artist)) continue;
    const k = `${item.title.toLowerCase()}::${item.artist.toLowerCase()}`;
    const prev = counts.get(k);
    counts.set(k, {
      title: item.title,
      artist: item.artist,
      cover: item.cover || prev?.cover,
      plays: (prev?.plays ?? 0) + 1,
    });
  }
  return Array.from(counts.values())
    .sort((a, b) => b.plays - a.plays)
    .slice(0, 3);
}

const FALLBACK_TOP: StoredTopTrack[] = siteConfig.recentTracksFallback.map(
  (t, idx) => ({
    title: t.title,
    artist: t.artist,
    cover: t.cover,
    plays: 3 - idx,
  })
);

export async function GET() {
  const lbUser = process.env.LISTENBRAINZ_USERNAME?.trim();
  const lfmUser = process.env.LASTFM_USERNAME?.trim();
  const lfmKey = process.env.LASTFM_API_KEY?.trim();

  // 1. ListenBrainz
  if (lbUser) {
    try {
      const [playingRes, listensRes] = await Promise.all([
        fetch(
          `https://api.listenbrainz.org/1/user/${encodeURIComponent(lbUser)}/playing-now`,
          { cache: "no-store" }
        ),
        fetch(
          `https://api.listenbrainz.org/1/user/${encodeURIComponent(lbUser)}/listens?count=10`,
          { cache: "no-store" }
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
            playedAtMs: l.listened_at ? l.listened_at * 1000 : undefined,
          }));

        if (recent.length > 0 || nowPlaying) {
          return NextResponse.json({
            source: "listenbrainz",
            live: true,
            nowPlaying,
            recent: recent.slice(0, 5),
            topToday: deriveTopFromRecent(recent),
          });
        }
      }
    } catch {
      // fall through
    }
  }

  // 2. Last.fm
  if (lfmUser && lfmKey) {
    try {
      const res = await fetch(
        `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(
          lfmUser
        )}&api_key=${encodeURIComponent(lfmKey)}&format=json&limit=10`,
        { cache: "no-store" }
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
            playedAt:
              t["@attr"]?.nowplaying === "true"
                ? "now"
                : t.date?.uts
                ? formatAgo(Number(t.date.uts))
                : "recently",
            playedAtMs: t.date?.uts ? Number(t.date.uts) * 1000 : undefined,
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
            recent: recent.slice(0, 5),
            topToday: deriveTopFromRecent(recent),
          });
        }
      }
    } catch {
      // fall through
    }
  }

  // 3. Recorded tracks from live Lanyard YouTube Music Rich Presence
  const [stored, topToday] = await Promise.all([
    listRecentTracks(),
    listTopTracksToday(),
  ]);
  const validStored = stored.filter((s) => isValidMusicTrack(s.title, s.artist));
  const validTop = topToday.filter((s) => isValidMusicTrack(s.title, s.artist));

  if (validStored.length > 0 || validTop.length > 0) {
    return NextResponse.json({
      source: "lanyard-history",
      live: true,
      nowPlaying: null,
      recent: validStored.map((s) => ({
        title: s.title,
        artist: s.artist,
        cover: s.cover,
        playedAt: formatAgo(Math.floor(s.playedAtMs / 1000)),
        playedAtMs: s.playedAtMs,
      })),
      topToday: validTop.length > 0 ? validTop : FALLBACK_TOP,
    });
  }

  // 4. Fallback
  return NextResponse.json({
    source: "fallback",
    live: false,
    nowPlaying: null,
    recent: siteConfig.recentTracksFallback,
    topToday: FALLBACK_TOP,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      title?: unknown;
      artist?: unknown;
      cover?: unknown;
    };
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const artist = typeof body.artist === "string" ? body.artist.trim() : "";
    const cover =
      typeof body.cover === "string" && body.cover.startsWith("http")
        ? body.cover
        : undefined;

    if (!isValidMusicTrack(title, artist)) {
      return NextResponse.json({ ignored: true }, { status: 200 });
    }

    const updated = await recordRecentTrack({ title, artist, cover });
    const topToday = await listTopTracksToday();
    return NextResponse.json({
      recent: updated.map((s) => ({
        title: s.title,
        artist: s.artist,
        cover: s.cover,
        playedAt: formatAgo(Math.floor(s.playedAtMs / 1000)),
        playedAtMs: s.playedAtMs,
      })),
      topToday,
    });
  } catch {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }
}

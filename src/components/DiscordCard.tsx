"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Disc3, Gamepad2, MessageSquare, Music2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { RecentTrackItem } from "@/app/api/recent-tracks/route";

type DiscordStatus = "online" | "idle" | "dnd" | "offline";

interface LanyardActivity {
  name: string;
  type: number;
  details?: string;
  state?: string;
  assets?: {
    large_image?: string;
    large_text?: string;
  };
}

interface LanyardData {
  discord_status: DiscordStatus;
  discord_user?: {
    id: string;
    username: string;
    global_name?: string;
    avatar?: string;
  };
  spotify?: {
    song: string;
    artist: string;
    album_art_url?: string;
  } | null;
  activities?: LanyardActivity[];
}

interface RecentTracksPayload {
  source: string;
  live: boolean;
  nowPlaying: RecentTrackItem | null;
  recent: RecentTrackItem[];
}

function resolveActivityImage(act?: LanyardActivity): string | null {
  const raw = act?.assets?.large_image;
  if (!raw) return null;
  if (raw.startsWith("mp:external/")) {
    const httpsIdx = raw.indexOf("https/");
    if (httpsIdx !== -1) return "https://" + raw.slice(httpsIdx + 6);
  }
  return null;
}

export function DiscordCard({
  onStatusChange,
}: {
  onStatusChange?: (status: DiscordStatus) => void;
}) {
  const [data, setData] = useState<LanyardData | null>(null);
  const [tracks, setTracks] = useState<RecentTracksPayload | null>(null);

  useEffect(() => {
    const uid = siteConfig.discord.userId;
    let ws: WebSocket | null = null;
    let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
    let closed = false;

    const applyState = (payload: LanyardData) => {
      setData(payload);
      onStatusChange?.(payload.discord_status || "offline");
    };

    fetch(`https://api.lanyard.rest/v1/users/${uid}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!closed && json?.success && json.data) {
          applyState(json.data as LanyardData);
        }
      })
      .catch(() => {});

    fetch("/api/recent-tracks")
      .then((r) => (r.ok ? r.json() : null))
      .then((json: RecentTracksPayload | null) => {
        if (!closed && json) setTracks(json);
      })
      .catch(() => {});

    try {
      ws = new WebSocket("wss://api.lanyard.rest/socket");
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            op: number;
            t?: string;
            d?: { heartbeat_interval?: number } & LanyardData;
          };

          if (msg.op === 1 && msg.d?.heartbeat_interval) {
            ws?.send(JSON.stringify({ op: 2, d: { subscribe_to_id: uid } }));
            heartbeatTimer = setInterval(() => {
              if (ws?.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ op: 3 }));
              }
            }, msg.d.heartbeat_interval);
          }

          if (msg.op === 0 && (msg.t === "INIT_STATE" || msg.t === "PRESENCE_UPDATE") && msg.d) {
            applyState(msg.d);
          }
        } catch {
          // ignore malformed frames
        }
      };
    } catch {
      // ignore websocket errors
    }

    return () => {
      closed = true;
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      ws?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const status: DiscordStatus = data?.discord_status || "offline";
  const statusBadge =
    status === "online"
      ? { dot: "bg-emerald-500", label: "online" }
      : status === "idle"
      ? { dot: "bg-amber-400", label: "idle" }
      : status === "dnd"
      ? { dot: "bg-rose-500", label: "do not disturb" }
      : { dot: "bg-[#B83E64]/45", label: "offline" };

  const avatarUrl =
    data?.discord_user?.avatar && data.discord_user.id
      ? `https://cdn.discordapp.com/avatars/${data.discord_user.id}/${data.discord_user.avatar}.png?size=128`
      : siteConfig.avatar;

  // Detect YouTube Music activity in Discord Rich Presence if active
  const ytMusicActivity = data?.activities?.find((a) =>
    /youtube\s*music/i.test(a.name)
  );
  const gameActivity = data?.activities?.find(
    (a) => a.type !== 2 && a.type !== 4 && !/youtube\s*music/i.test(a.name)
  );

  const recentList = tracks?.recent ?? siteConfig.recentTracksFallback;
  const featuredTrack: RecentTrackItem & { isLive: boolean; via: string } =
    ytMusicActivity
      ? {
          title: ytMusicActivity.details || "listening on youtube music",
          artist: ytMusicActivity.state || "youtube music",
          cover:
            resolveActivityImage(ytMusicActivity) || siteConfig.music.cover,
          playedAt: "now",
          isLive: true,
          via: "now playing on youtube music",
        }
      : data?.spotify
      ? {
          title: data.spotify.song,
          artist: data.spotify.artist,
          cover: data.spotify.album_art_url || siteConfig.music.cover,
          playedAt: "now",
          isLive: true,
          via: "listening live",
        }
      : tracks?.nowPlaying
      ? {
          ...tracks.nowPlaying,
          cover: tracks.nowPlaying.cover || siteConfig.music.cover,
          isLive: true,
          via: "now playing on youtube music",
        }
      : {
          ...(recentList[0] ?? siteConfig.recentTracksFallback[0]),
          cover:
            recentList[0]?.cover || siteConfig.music.cover,
          isLive: false,
          via: tracks?.live ? "last listened to · youtube music" : "on rotation · youtube music",
        };

  return (
    <div className="shoji-card min-h-[300px] rounded-3xl p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E06C8E]/15 pb-3.5">
        <span className="font-mono-label inline-flex items-center gap-2 text-[11px] tracking-[0.14em] text-[#5C4F54] uppercase">
          <Music2 className="h-3.5 w-3.5 text-[#B83E64]" />
          <span>youtube music &amp; discord</span>
        </span>
        <span className="font-mono-label inline-flex items-center gap-2 rounded-full border border-[#E06C8E]/25 bg-white/80 px-2.5 py-0.5 text-[11px] text-[#1A1517]">
          <span className={`h-2 w-2 rounded-full ${statusBadge.dot}`} />
          <span>{statusBadge.label}</span>
        </span>
      </div>

      {/* 2-Column Split: Featured Artwork Left, Details + Discord + Recently Right */}
      <div className="mt-5 grid grid-cols-1 items-start gap-6 md:grid-cols-12">
        {/* Left Album Cover */}
        <div className="md:col-span-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[#E06C8E]/30 bg-[#FDEFF3] shadow-sm">
            {featuredTrack.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={featuredTrack.cover}
                alt={featuredTrack.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Disc3 className="h-14 w-14 text-[#E06C8E]" />
              </div>
            )}
          </div>
        </div>

        {/* Right Details */}
        <div className="min-w-0 md:col-span-8">
          <p className="font-mono-label flex items-center gap-1.5 text-[11px] text-[#B83E64]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                featuredTrack.isLive ? "bg-emerald-500" : "bg-[#E06C8E]"
              }`}
            />
            <span>{featuredTrack.via}</span>
          </p>

          <h3 className="font-display mt-1.5 truncate text-2xl font-extrabold tracking-tight text-[#1A1517] sm:text-3xl">
            {featuredTrack.title}
          </h3>
          <p className="mt-0.5 truncate text-sm text-[#5C4F54]">
            {featuredTrack.artist}
          </p>

          {/* Embedded Discord Profile Card */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E06C8E]/20 bg-[#FDEFF3]/55 p-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#E06C8E]/30 bg-white">
                <Image
                  src={avatarUrl}
                  alt="discord avatar"
                  width={40}
                  height={40}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#1A1517]">
                  {data?.discord_user?.global_name ||
                    data?.discord_user?.username ||
                    siteConfig.discord.username}
                </p>
                <p className="font-mono-label truncate text-[11px] text-[#5C4F54]">
                  @{data?.discord_user?.username || siteConfig.discord.username}
                </p>
              </div>
            </div>

            {gameActivity ? (
              <span className="font-mono-label inline-flex items-center gap-1.5 rounded-full border border-[#E06C8E]/25 bg-white px-2.5 py-1 text-[11px] text-[#1A1517]">
                <Gamepad2 className="h-3.5 w-3.5 text-[#B83E64]" />
                <span className="max-w-[160px] truncate">{gameActivity.name}</span>
              </span>
            ) : (
              <span className="font-mono-label inline-flex items-center gap-1.5 text-[11px] text-[#5C4F54]">
                <MessageSquare className="h-3.5 w-3.5 text-[#B83E64]" />
                <span>{status === "offline" ? "away" : "c++ / resolve"}</span>
              </span>
            )}
          </div>

          {/* Recently Listened List */}
          <div className="mt-4">
            <p className="font-mono-label mb-2 text-[10px] tracking-[0.14em] text-[#5C4F54] uppercase">
              recently
            </p>
            <ul className="divide-y divide-[#E06C8E]/15 rounded-2xl border border-[#E06C8E]/15 bg-white/75 px-3.5">
              {recentList.slice(0, 3).map((item, idx) => (
                <li
                  key={`${item.title}-${idx}`}
                  className="flex items-center justify-between gap-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.cover || siteConfig.music.cover}
                      alt=""
                      className="h-7 w-7 shrink-0 rounded-lg border border-[#E06C8E]/20 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#1A1517]">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-[#5C4F54]">
                        {item.artist}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-label shrink-0 text-[10px] text-[#5C4F54]">
                    {item.playedAt}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

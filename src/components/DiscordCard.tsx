"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Disc3, Gamepad2, MessageSquare, Music2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { isValidMusicTrack } from "@/lib/musicFilter";
import type { RecentTrackItem } from "@/app/api/recent-tracks/route";
import type { StoredTopTrack } from "@/lib/store";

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
  topToday?: StoredTopTrack[];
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

function formatAgoMs(tsMs?: number, fallbackLabel = "recently"): string {
  if (!tsMs) return fallbackLabel;
  const diffMin = Math.max(1, Math.floor((Date.now() - tsMs) / 60_000));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h ago`;
  return `${Math.floor(diffH / 24)}d ago`;
}

function broadcastTopUpdate(topToday?: StoredTopTrack[], live = true) {
  if (!topToday) return;
  window.dispatchEvent(
    new CustomEvent("lucids-ytm-updated", { detail: { topToday, live } })
  );
}

export function DiscordCard({
  onStatusChange,
}: {
  onStatusChange?: (status: DiscordStatus) => void;
}) {
  const [data, setData] = useState<LanyardData | null>(null);
  const [tracks, setTracks] = useState<RecentTracksPayload | null>(null);
  const lastRecordedRef = useRef<string>("");

  // Remove any legacy localStorage music keys so every browser & incognito tab shares only Redis state
  useEffect(() => {
    try {
      localStorage.removeItem("lucids_ytm_history");
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith("lucids_ytm_top_")) {
          localStorage.removeItem(key);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const uid = siteConfig.discord.userId;
    let ws: WebSocket | null = null;
    let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let reconnectDelay = 3000;
    let closed = false;

    const applyState = (payload: LanyardData) => {
      setData(payload);
      onStatusChange?.(payload.discord_status || "offline");
    };

    const fetchLanyardSnapshot = () => {
      fetch(`https://api.lanyard.rest/v1/users/${uid}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          if (!closed && json?.success && json.data) {
            applyState(json.data as LanyardData);
          }
        })
        .catch(() => {});
    };

    const fetchRecent = () => {
      fetch("/api/recent-tracks", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((json: RecentTracksPayload | null) => {
          if (!closed && json) {
            setTracks(json);
            broadcastTopUpdate(json.topToday, json.live);
          }
        })
        .catch(() => {});
    };

    const connectWs = () => {
      if (closed) return;
      try {
        ws = new WebSocket("wss://api.lanyard.rest/socket");
        ws.onopen = () => {
          reconnectDelay = 3000;
        };
        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data as string) as {
              op: number;
              t?: string;
              d?: { heartbeat_interval?: number } & LanyardData;
            };

            if (msg.op === 1 && msg.d?.heartbeat_interval) {
              ws?.send(JSON.stringify({ op: 2, d: { subscribe_to_id: uid } }));
              if (heartbeatTimer) clearInterval(heartbeatTimer);
              heartbeatTimer = setInterval(() => {
                if (ws?.readyState === WebSocket.OPEN) {
                  ws.send(JSON.stringify({ op: 3 }));
                }
              }, msg.d.heartbeat_interval);
            }

            if (
              msg.op === 0 &&
              (msg.t === "INIT_STATE" || msg.t === "PRESENCE_UPDATE") &&
              msg.d
            ) {
              applyState(msg.d);
            }
          } catch {
            // ignore malformed frames
          }
        };
        ws.onclose = () => {
          if (heartbeatTimer) {
            clearInterval(heartbeatTimer);
            heartbeatTimer = null;
          }
          if (!closed) {
            reconnectTimer = setTimeout(() => {
              reconnectDelay = Math.min(15_000, reconnectDelay * 1.5);
              connectWs();
            }, reconnectDelay);
          }
        };
        ws.onerror = () => {
          ws?.close();
        };
      } catch {
        // ignore websocket errors
      }
    };

    fetchLanyardSnapshot();
    fetchRecent();
    connectWs();

    // Check Lanyard every 25s (0 Redis cost) & sync shared DB every 60s
    const lanyardPoll = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchLanyardSnapshot();
    }, 25_000);

    const dbSyncPoll = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchRecent();
    }, 60_000);

    const onVisibility = () => {
      if (!document.hidden) {
        fetchLanyardSnapshot();
        fetchRecent();
        if (!ws || ws.readyState === WebSocket.CLOSED) {
          connectWs();
        }
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      closed = true;
      if (heartbeatTimer) clearInterval(heartbeatTimer);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      clearInterval(lanyardPoll);
      clearInterval(dbSyncPoll);
      document.removeEventListener("visibilitychange", onVisibility);
      ws?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ytMusicActivity = data?.activities?.find(
    (a) =>
      /youtube\s*music/i.test(a.name) &&
      isValidMusicTrack(a.details, a.state)
  );
  const liveTrack: { title: string; artist: string; cover?: string; via: string } | null =
    ytMusicActivity?.details
      ? {
          title: ytMusicActivity.details,
          artist: ytMusicActivity.state || "youtube music",
          cover: resolveActivityImage(ytMusicActivity) || undefined,
          via: "now playing on youtube music",
        }
      : data?.spotify
      ? {
          title: data.spotify.song,
          artist: data.spotify.artist,
          cover: data.spotify.album_art_url || undefined,
          via: "listening live",
        }
      : tracks?.nowPlaying &&
        isValidMusicTrack(tracks.nowPlaying.title, tracks.nowPlaying.artist)
      ? {
          title: tracks.nowPlaying.title,
          artist: tracks.nowPlaying.artist,
          cover: tracks.nowPlaying.cover,
          via: "now playing on youtube music",
        }
      : null;

  useEffect(() => {
    if (!liveTrack?.title) return;
    const sig = `${liveTrack.title}::${liveTrack.artist}`.toLowerCase();
    if (lastRecordedRef.current === sig) return;
    lastRecordedRef.current = sig;

    fetch("/api/recent-tracks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: liveTrack.title,
        artist: liveTrack.artist,
        cover: liveTrack.cover,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { recent?: RecentTrackItem[]; topToday?: StoredTopTrack[] } | null) => {
        if (json?.recent) {
          setTracks((prev) => ({
            source: "redis-shared",
            live: true,
            nowPlaying: prev?.nowPlaying ?? null,
            recent: json.recent!,
            topToday: json.topToday,
          }));
          broadcastTopUpdate(json.topToday, true);
        }
      })
      .catch(() => {});
  }, [liveTrack?.title, liveTrack?.artist, liveTrack?.cover]);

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

  const gameActivity = data?.activities?.find(
    (a) => a.type !== 2 && a.type !== 4 && !/youtube\s*music/i.test(a.name)
  );

  // Use ONLY shared server/DB state (with curated fallback only if DB is empty)
  const serverValid = (tracks?.recent ?? []).filter((item) =>
    isValidMusicTrack(item.title, item.artist)
  );
  const pool: RecentTrackItem[] =
    serverValid.length > 0 ? serverValid : siteConfig.recentTracksFallback;

  const featuredTrack = liveTrack
    ? {
        ...liveTrack,
        cover: liveTrack.cover || siteConfig.music.cover,
        isLive: true,
      }
    : {
        ...(pool[0] ?? siteConfig.recentTracksFallback[0]),
        cover: pool[0]?.cover || siteConfig.music.cover,
        isLive: false,
        via: tracks?.live
          ? "last listened to · youtube music"
          : "on rotation · youtube music",
      };

  const featuredSig = `${featuredTrack.title}::${featuredTrack.artist}`.toLowerCase();
  const recentList = pool.filter(
    (item) => `${item.title}::${item.artist}`.toLowerCase() !== featuredSig
  );

  return (
    <div className="shoji-card min-h-[300px] rounded-3xl p-5 sm:p-6">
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

      <div className="mt-5 grid grid-cols-1 items-start gap-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[#E06C8E]/30 bg-[#FDEFF3] shadow-sm">
            {featuredTrack.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={featuredTrack.cover}
                alt={featuredTrack.title}
                onError={(e) => {
                  if (
                    e.currentTarget.src !==
                    window.location.origin + siteConfig.music.cover
                  ) {
                    e.currentTarget.src = siteConfig.music.cover;
                  }
                }}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Disc3 className="h-14 w-14 text-[#E06C8E]" />
              </div>
            )}
          </div>
        </div>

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

          <div className="mt-4">
            <p className="font-mono-label mb-2 text-[10px] tracking-[0.14em] text-[#5C4F54] uppercase">
              recently
            </p>
            <ul className="divide-y divide-[#E06C8E]/15 rounded-2xl border border-[#E06C8E]/15 bg-white/75 px-3.5">
              {recentList.length > 0 ? (
                recentList.slice(0, 3).map((item, idx) => (
                  <li
                    key={`${item.title}-${idx}`}
                    className="flex items-center justify-between gap-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.cover || siteConfig.music.cover}
                        alt=""
                        onError={(e) => {
                          if (
                            e.currentTarget.src !==
                            window.location.origin + siteConfig.music.cover
                          ) {
                            e.currentTarget.src = siteConfig.music.cover;
                          }
                        }}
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
                      {formatAgoMs(item.playedAtMs, item.playedAt)}
                    </span>
                  </li>
                ))
              ) : (
                <li className="font-mono-label py-3 text-center text-[11px] text-[#5C4F54]">
                  play another song to build today&apos;s queue...
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Disc3, Gamepad2, MessageSquare } from "lucide-react";
import { siteConfig } from "@/config/site";

type DiscordStatus = "online" | "idle" | "dnd" | "offline";

interface LanyardActivity {
  name: string;
  type: number;
  details?: string;
  state?: string;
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

export function DiscordCard({
  onStatusChange,
}: {
  onStatusChange?: (status: DiscordStatus) => void;
}) {
  const [data, setData] = useState<LanyardData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const uid = siteConfig.discord.userId;
    let ws: WebSocket | null = null;
    let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
    let closed = false;

    const applyState = (payload: LanyardData) => {
      setData(payload);
      setFailed(false);
      onStatusChange?.(payload.discord_status || "offline");
    };

    // Initial REST snapshot for immediate paint
    fetch(`https://api.lanyard.rest/v1/users/${uid}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!closed && json?.success && json.data) {
          applyState(json.data as LanyardData);
        }
      })
      .catch(() => {
        if (!closed) setFailed(true);
      });

    // Live WebSocket subscription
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
      ws.onerror = () => {
        if (!closed && !data) setFailed(true);
      };
    } catch {
      setFailed(true);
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

  const customActivity = data?.activities?.find((a) => a.type !== 2 && a.type !== 4);

  return (
    <div className="shoji-card rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono-label text-[11px] tracking-[0.14em] text-[#5C4F54] uppercase">
          discord · lanyard live
        </span>
        <span className="font-mono-label inline-flex items-center gap-2 rounded-full border border-[#E06C8E]/25 bg-white/80 px-2.5 py-0.5 text-[11px] text-[#1A1517]">
          <span className={`h-2 w-2 rounded-full ${statusBadge.dot}`} />
          <span>{statusBadge.label}</span>
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3.5">
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-[#E06C8E]/30 bg-[#FDEFF3]">
          <Image
            src={avatarUrl}
            alt="discord avatar"
            width={48}
            height={48}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#1A1517]">
            {data?.discord_user?.global_name ||
              data?.discord_user?.username ||
              siteConfig.discord.username}
          </p>
          <p className="font-mono-label truncate text-xs text-[#5C4F54]">
            @{data?.discord_user?.username || siteConfig.discord.username}
          </p>
        </div>
      </div>

      {/* Spotify or Rich Presence */}
      <div className="mt-4 rounded-2xl border border-[#E06C8E]/15 bg-[#FDEFF3]/55 p-3.5">
        {data?.spotify ? (
          <div className="flex items-center gap-3">
            {data.spotify.album_art_url ? (
              <Image
                src={data.spotify.album_art_url}
                alt={data.spotify.song}
                width={40}
                height={40}
                className="h-10 w-10 rounded-xl object-cover"
              />
            ) : (
              <Disc3 className="h-8 w-8 text-[#B83E64]" />
            )}
            <div className="min-w-0">
              <p className="font-mono-label text-[10px] tracking-[0.12em] text-[#B83E64] uppercase">
                listening on spotify
              </p>
              <p className="truncate text-xs font-medium text-[#1A1517]">{data.spotify.song}</p>
              <p className="truncate text-[11px] text-[#5C4F54]">{data.spotify.artist}</p>
            </div>
          </div>
        ) : customActivity ? (
          <div className="flex items-center gap-3">
            <Gamepad2 className="h-5 w-5 shrink-0 text-[#B83E64]" />
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-[#1A1517]">{customActivity.name}</p>
              {(customActivity.details || customActivity.state) && (
                <p className="truncate text-[11px] text-[#5C4F54]">
                  {customActivity.details || customActivity.state}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 text-xs text-[#5C4F54]">
            <MessageSquare className="h-4 w-4 shrink-0 text-[#B83E64]" />
            <span>
              {failed
                ? "presence feed temporarily unavailable — likely studying or editing."
                : status === "offline"
                ? "currently away from keyboard."
                : "online — probably in c++ lab or editing clips."}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

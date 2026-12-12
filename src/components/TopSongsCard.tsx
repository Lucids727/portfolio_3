"use client";

import { useEffect, useRef, useState } from "react";
import { Flame } from "lucide-react";
import { siteConfig } from "@/config/site";
import { isValidMusicTrack } from "@/lib/musicFilter";
import type { StoredTopTrack } from "@/lib/store";

function getHcmDateKey(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());
}

function readLocalTopToday(dateKey: string): StoredTopTrack[] {
  try {
    const raw = localStorage.getItem("lucids_ytm_top_" + dateKey);
    if (!raw) return [];
    const map = JSON.parse(raw) as Record<string, StoredTopTrack>;
    return Object.values(map)
      .filter((t) => isValidMusicTrack(t.title, t.artist))
      .sort((a, b) => b.plays - a.plays)
      .slice(0, 3);
  } catch {
    return [];
  }
}

const FALLBACK_TOP: StoredTopTrack[] = siteConfig.recentTracksFallback.map(
  (t, idx) => ({
    title: t.title,
    artist: t.artist,
    cover: t.cover,
    plays: 3 - idx,
  })
);

export function TopSongsCard() {
  const [serverTop, setServerTop] = useState<StoredTopTrack[]>([]);
  const [localTop, setLocalTop] = useState<StoredTopTrack[]>([]);
  const [isLive, setIsLive] = useState(false);
  const activeDateRef = useRef<string>(getHcmDateKey());

  useEffect(() => {
    let active = true;

    const load = () => {
      const todayKey = getHcmDateKey();
      activeDateRef.current = todayKey;
      setLocalTop(readLocalTopToday(todayKey));
      fetch("/api/recent-tracks", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { live?: boolean; topToday?: StoredTopTrack[] } | null) => {
          if (!active || !data) return;
          if (Array.isArray(data.topToday)) {
            setServerTop(
              data.topToday.filter((t) => isValidMusicTrack(t.title, t.artist))
            );
          }
          setIsLive(Boolean(data.live));
        })
        .catch(() => {});
    };

    load();
    window.addEventListener("lucids-ytm-updated", load);

    // Check every 30s if midnight (12:00 AM UTC+7) has passed to reset Top 3 cleanly
    const midnightWatcher = window.setInterval(() => {
      const currentKey = getHcmDateKey();
      if (currentKey !== activeDateRef.current) {
        activeDateRef.current = currentKey;
        setLocalTop([]);
        setServerTop([]);
        load();
      }
    }, 30_000);

    return () => {
      active = false;
      window.removeEventListener("lucids-ytm-updated", load);
      window.clearInterval(midnightWatcher);
    };
  }, []);

  // Merge local + server top songs, picking max plays per track
  const mergedMap = new Map<string, StoredTopTrack>();
  for (const item of [...localTop, ...serverTop]) {
    const k = `${item.title.toLowerCase()}::${item.artist.toLowerCase()}`;
    const prev = mergedMap.get(k);
    if (!prev || item.plays > prev.plays) {
      mergedMap.set(k, {
        ...item,
        cover: item.cover || prev?.cover,
      });
    }
  }

  let topList = Array.from(mergedMap.values())
    .sort((a, b) => b.plays - a.plays)
    .slice(0, 3);

  if (topList.length === 0) {
    topList = FALLBACK_TOP;
  }

  const maxPlays = Math.max(1, topList[0]?.plays ?? 1);

  return (
    <div className="shoji-card min-h-[210px] rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono-label inline-flex items-center gap-2 text-[11px] tracking-[0.14em] text-[#5C4F54] uppercase">
          <Flame className="h-3.5 w-3.5 text-[#B83E64]" />
          <span>youtube music · top 3 today</span>
        </span>
        <span className="font-mono-label rounded-full border border-[#E06C8E]/25 bg-[#FDEFF3] px-2.5 py-0.5 text-[10px] text-[#B83E64]">
          {isLive || localTop.length > 0 ? "resets 12am utc+7" : "on repeat"}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {topList.map((track, idx) => {
          const pct = Math.max(20, Math.round((track.plays / maxPlays) * 100));
          return (
            <div
              key={`${track.title}-${idx}`}
              className="flex flex-col justify-between rounded-2xl border border-[#E06C8E]/20 bg-white/80 p-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#E06C8E]/25 bg-[#FDEFF3]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={track.cover || siteConfig.music.cover}
                    alt={track.title}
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
                </div>
                <div className="min-w-0 flex-1">
                  <span className="font-mono-label text-[10px] font-semibold text-[#B83E64]">
                    #0{idx + 1}
                  </span>
                  <p className="truncate text-sm font-semibold text-[#1A1517]">
                    {track.title}
                  </p>
                  <p className="truncate text-xs text-[#5C4F54]">{track.artist}</p>
                </div>
              </div>

              <div className="mt-3">
                <div className="font-mono-label mb-1 flex items-center justify-between text-[10px] text-[#5C4F54]">
                  <span>today</span>
                  <span>
                    {track.plays} play{track.plays === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#FDEFF3]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#F1A3BB] to-[#B83E64]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

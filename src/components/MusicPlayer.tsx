"use client";

import Image from "next/image";
import { Maximize2, Mic2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useAudio } from "./AudioProvider";
import { siteConfig } from "@/config/site";

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function MusicPlayer() {
  const {
    isPlaying,
    isMuted,
    volume,
    currentTime,
    duration,
    lyrics,
    activeLyricIndex,
    setFullscreen,
    togglePlay,
    toggleMute,
    setVolume,
    seek,
  } = useAudio();
  const prefersReduced = useReducedMotion();

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVol = isMuted ? 0 : volume;

  const activeLine =
    activeLyricIndex >= 0 ? lyrics[activeLyricIndex]?.text : lyrics[0]?.text;
  const nextLine =
    activeLyricIndex >= 0
      ? lyrics[activeLyricIndex + 1]?.text
      : lyrics[1]?.text;

  return (
    <div className="space-y-3">
      {/* Clickable 2-line Synced Lyrics Stage (opens dedicated particle lyrics view) */}
      <button
        type="button"
        onClick={() => setFullscreen(true)}
        aria-label="open dedicated particle lyrics view"
        className="group shoji-card flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-4 py-3 text-left transition hover:border-[#E06C8E]/50 hover:bg-[#FDEFF3]/70"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Mic2 className="h-3 w-3 shrink-0 text-[#B83E64]" />
            <span className="font-mono-label text-[10px] tracking-[0.14em] text-[#B83E64] uppercase">
              synced lyrics
            </span>
          </div>
          <p className="mt-1 truncate text-sm font-semibold text-[#1A1517]">
            {activeLine || "kuraku semai no ga suki datta"}
          </p>
          <p className="truncate text-xs text-[#5C4F54]/80">
            {nextLine || "fukaku kaburu fuudo no naka"}
          </p>
        </div>

        <span className="font-mono-label shrink-0 rounded-full border border-[#E06C8E]/30 bg-white px-3 py-1 text-[10px] tracking-[0.12em] text-[#B83E64] transition group-hover:bg-[#1A1517] group-hover:text-white">
          particles ↗
        </span>
      </button>

      {/* Main Inline Player Card */}
      <div className="shoji-card relative w-full rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-[#E06C8E]/30 bg-[#FDEFF3]">
              <Image
                src={siteConfig.music.cover}
                alt={`${siteConfig.music.title} cover art`}
                width={48}
                height={48}
                className={`h-full w-full object-cover ${
                  isPlaying && !prefersReduced ? "animate-spin-slow" : ""
                }`}
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono-label text-[10px] tracking-[0.16em] text-[#B83E64] uppercase">
                  now playing
                </span>
                <span className="inline-flex h-2.5 items-end gap-[2px]" aria-hidden="true">
                  {[0.7, 1, 0.55].map((h, i) => (
                    <span
                      key={i}
                      className={`w-[2px] rounded-full bg-[#E06C8E] transition-all duration-300 ${
                        isPlaying && !prefersReduced ? "animate-pulse" : "opacity-40"
                      }`}
                      style={{ height: isPlaying ? `${Math.round(h * 10)}px` : "3px" }}
                    />
                  ))}
                </span>
              </div>
              <p className="truncate text-sm font-medium text-[#1A1517]">
                {siteConfig.music.title}
              </p>
              <p className="font-mono-label truncate text-xs text-[#5C4F54]">
                {siteConfig.music.artist}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full border border-[#E06C8E]/25 bg-white/80 pr-2.5 pl-1">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "unmute audio" : "mute audio"}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#5C4F54] transition hover:text-[#1A1517]"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={effectiveVol}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="hero player volume"
                className="h-1 w-16 cursor-pointer appearance-none rounded-full accent-[#B83E64] sm:w-20"
                style={{
                  background: `linear-gradient(to right, #E06C8E ${effectiveVol * 100}%, rgba(246,194,208,0.55) ${effectiveVol * 100}%)`,
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => setFullscreen(true)}
              aria-label="open full-screen player"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E06C8E]/25 bg-white/80 text-[#5C4F54] transition hover:border-[#E06C8E] hover:text-[#1A1517]"
            >
              <Maximize2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "pause music" : "play music"}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#1A1517] text-white shadow-sm transition hover:bg-[#B83E64]"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4 translate-x-[1px]" />
              )}
            </button>
          </div>
        </div>

        <div className="mt-3.5 flex items-center gap-3">
          <span className="font-mono-label w-9 text-[11px] text-[#5C4F54]">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="seek track progress"
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#F6C2D0]/60 accent-[#B83E64]"
            style={{
              background: `linear-gradient(to right, #E06C8E ${progressPct}%, rgba(246,194,208,0.5) ${progressPct}%)`,
            }}
          />
          <span className="font-mono-label w-9 text-right text-[11px] text-[#5C4F54]">
            {formatTime(duration)}
          </span>
        </div>
      </div>
    </div>
  );
}

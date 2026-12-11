"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Maximize2, Minimize2, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useAudio } from "./AudioProvider";
import { ParticleLyricsCanvas } from "./ParticleLyricsCanvas";
import { siteConfig } from "@/config/site";

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function FloatingMusicPlayer() {
  const {
    entered,
    isPlaying,
    isMuted,
    volume,
    currentTime,
    duration,
    fullscreen,
    lyricLang,
    lyrics,
    activeLyricIndex,
    setFullscreen,
    setLyricLang,
    togglePlay,
    toggleMute,
    setVolume,
    seek,
  } = useAudio();
  const pathname = usePathname();
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  const isStoryPage = pathname.startsWith("/work");
  const showFloating = isStoryPage || (entered && scrolledPastHero);

  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 520);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen, setFullscreen]);

  const effectiveVol = isMuted ? 0 : volume;
  const activeLine =
    activeLyricIndex >= 0
      ? lyrics[activeLyricIndex]
      : lyrics[0] || { time: 0, text: "♪ seisyun complex · kessoku band" };
  const nextLine =
    activeLyricIndex >= 0 ? lyrics[activeLyricIndex + 1] : lyrics[1];

  let lineProgress = 0;
  if (activeLyricIndex >= 0 && activeLine) {
    const endT = nextLine?.time ?? activeLine.time + 3.2;
    lineProgress = Math.max(
      0,
      Math.min(1, (currentTime - activeLine.time) / Math.max(0.8, endT - activeLine.time))
    );
  }

  return (
    <>
      {/* Persistent Floating Bottom Mini-Player Pill */}
      <AnimatePresence>
        {showFloating && !fullscreen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.25 }}
            aria-label="floating music player"
            className="fixed bottom-4 left-1/2 z-[60] flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-2.5 rounded-full border border-[#E06C8E]/45 bg-white/95 px-3 py-2 shadow-[0_14px_34px_-10px_rgba(26,21,23,0.22)] backdrop-blur-md sm:gap-3 sm:px-3.5"
          >
            <Image
              src={siteConfig.music.cover}
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 shrink-0 rounded-full border border-[#E06C8E]/30 object-cover"
            />
            <div className="min-w-0 max-w-[110px] sm:max-w-[180px]">
              <p className="truncate text-xs font-medium text-[#1A1517]">
                {siteConfig.music.title}
              </p>
              <p className="font-mono-label truncate text-[10px] text-[#5C4F54]">
                {isPlaying && activeLyricIndex >= 0
                  ? activeLine.text
                  : siteConfig.music.artist}
              </p>
            </div>

            <div className="flex items-center gap-1.5 border-l border-[#E06C8E]/20 pl-2">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "unmute mini player" : "mute mini player"}
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#5C4F54] transition hover:bg-[#FDEFF3] hover:text-[#1A1517]"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={effectiveVol}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="mini player volume"
                className="h-1 w-14 cursor-pointer appearance-none rounded-full accent-[#B83E64] sm:w-16"
                style={{
                  background: `linear-gradient(to right, #E06C8E ${effectiveVol * 100}%, rgba(246,194,208,0.55) ${effectiveVol * 100}%)`,
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => setFullscreen(true)}
              aria-label="expand player"
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#5C4F54] transition hover:bg-[#FDEFF3] hover:text-[#1A1517]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "pause" : "play"}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#1A1517] text-white transition hover:bg-[#B83E64]"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5 translate-x-[1px]" />
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dedicated Fullscreen Particle Lyrics & Song View */}
      <AnimatePresence>
        {fullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="full-screen particle lyrics player"
            className="fixed inset-0 z-[70] flex flex-col items-center justify-between bg-[#FAF7F8]/95 px-5 py-7 backdrop-blur-xl sm:px-8 sm:py-10"
          >
            {/* Top Bar */}
            <div className="flex w-full max-w-[840px] items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Image
                  src={siteConfig.music.cover}
                  alt={siteConfig.music.title}
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-xl border border-[#E06C8E]/35 object-cover"
                />
                <div>
                  <p className="text-sm font-semibold text-[#1A1517]">
                    {siteConfig.music.title}
                  </p>
                  <p className="font-mono-label text-[11px] text-[#5C4F54]">
                    {siteConfig.music.artist} · 青春コンプレックス
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex rounded-full border border-[#E06C8E]/25 bg-white/85 p-0.5">
                  <button
                    type="button"
                    onClick={() => setLyricLang("romaji")}
                    className={`font-mono-label cursor-pointer rounded-full px-2.5 py-1 text-[11px] transition ${
                      lyricLang === "romaji"
                        ? "bg-[#1A1517] text-white"
                        : "text-[#5C4F54] hover:text-[#1A1517]"
                    }`}
                  >
                    romaji
                  </button>
                  <button
                    type="button"
                    onClick={() => setLyricLang("japanese")}
                    className={`font-mono-label cursor-pointer rounded-full px-2.5 py-1 text-[11px] transition ${
                      lyricLang === "japanese"
                        ? "bg-[#1A1517] text-white"
                        : "text-[#5C4F54] hover:text-[#1A1517]"
                    }`}
                  >
                    日本語
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setFullscreen(false)}
                  aria-label="close full-screen player"
                  className="font-mono-label inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E06C8E]/30 bg-white/85 px-3.5 py-1.5 text-xs text-[#5C4F54] transition hover:text-[#1A1517]"
                >
                  <span>esc</span>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Centerpiece: Particle-Animated Lyrics */}
            <div className="flex w-full max-w-[840px] flex-col items-center text-center">
              <ParticleLyricsCanvas
                text={activeLine.text}
                progress={lineProgress}
              />

              <div className="mt-4 max-w-xl space-y-1.5">
                <p className="text-base font-semibold text-[#1A1517] sm:text-lg">
                  {activeLine.text}
                </p>
                {nextLine && (
                  <p className="text-sm text-[#5C4F54]/70">{nextLine.text}</p>
                )}
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="shoji-card w-full max-w-[680px] rounded-3xl px-5 py-4">
              <div className="flex items-center gap-3">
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
                    background: `linear-gradient(to right, #E06C8E ${
                      duration > 0 ? (currentTime / duration) * 100 : 0
                    }%, rgba(246,194,208,0.5) ${
                      duration > 0 ? (currentTime / duration) * 100 : 0
                    }%)`,
                  }}
                />
                <span className="font-mono-label w-9 text-right text-[11px] text-[#5C4F54]">
                  {formatTime(duration)}
                </span>
              </div>

              <div className="mt-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? "unmute" : "mute"}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E06C8E]/30 bg-white text-[#5C4F54] transition hover:text-[#1A1517]"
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
                    aria-label="fullscreen player volume"
                    className="h-1.5 w-24 cursor-pointer appearance-none rounded-full accent-[#B83E64]"
                    style={{
                      background: `linear-gradient(to right, #E06C8E ${effectiveVol * 100}%, rgba(246,194,208,0.55) ${effectiveVol * 100}%)`,
                    }}
                  />
                </div>

                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "pause" : "play"}
                  className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#1A1517] text-white shadow-md transition hover:bg-[#B83E64]"
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5" />
                  ) : (
                    <Play className="h-5 w-5 translate-x-[1px]" />
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

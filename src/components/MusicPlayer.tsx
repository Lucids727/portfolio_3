"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Maximize2, Minimize2, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
    entered,
    isPlaying,
    isMuted,
    currentTime,
    duration,
    togglePlay,
    toggleMute,
    seek,
  } = useAudio();
  const prefersReduced = useReducedMotion();
  const [fullscreen, setFullscreen] = useState(false);
  const [showFloating, setShowFloating] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowFloating(window.scrollY > 520);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      {/* Inline Hero Player Card */}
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
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "unmute audio" : "mute audio"}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E06C8E]/25 bg-white/80 text-[#5C4F54] transition hover:border-[#E06C8E] hover:text-[#1A1517]"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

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
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
            </button>
          </div>
        </div>

        {/* Scrubber */}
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

      {/* Floating Bottom Mini-Player Pill (portaled to body above all sections) */}
      {mounted &&
        createPortal(
          <>
            <AnimatePresence>
              {entered && showFloating && !fullscreen && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.25 }}
                  className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-3 rounded-full border border-[#E06C8E]/45 bg-white/95 px-3.5 py-2 shadow-[0_14px_34px_-10px_rgba(26,21,23,0.22)] backdrop-blur-md"
                >
                  <Image
                    src={siteConfig.music.cover}
                    alt=""
                    width={28}
                    height={28}
                    className="h-7 w-7 rounded-full border border-[#E06C8E]/30 object-cover"
                  />
                  <div className="max-w-[140px] pr-1 sm:max-w-[200px]">
                    <p className="truncate text-xs font-medium text-[#1A1517]">
                      {siteConfig.music.title}
                    </p>
                    <p className="font-mono-label truncate text-[10px] text-[#5C4F54]">
                      {siteConfig.music.artist}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFullscreen(true)}
                    aria-label="expand player"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#5C4F54] transition hover:bg-[#FDEFF3] hover:text-[#1A1517]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "pause" : "play"}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#1A1517] text-white transition hover:bg-[#B83E64]"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-[1px]" />}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Fullscreen Sakura Player Modal */}
            <AnimatePresence>
              {fullscreen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  role="dialog"
                  aria-modal="true"
                  aria-label="full-screen music player"
                  className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#FAF7F8]/95 px-6 backdrop-blur-xl"
                >
                  <button
                    type="button"
                    onClick={() => setFullscreen(false)}
                    aria-label="close full-screen player"
                    className="font-mono-label absolute top-6 right-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E06C8E]/30 bg-white/80 px-3.5 py-1.5 text-xs text-[#5C4F54] transition hover:text-[#1A1517]"
                  >
                    <span>esc</span>
                    <Minimize2 className="h-3.5 w-3.5" />
                    <X className="h-3.5 w-3.5" />
                  </button>

                  <div className="relative flex flex-col items-center text-center">
                    <div className="relative mb-8 flex h-52 w-52 items-center justify-center">
                      {!prefersReduced && isPlaying && (
                        <>
                          <span className="absolute inset-0 animate-ping rounded-full bg-[#F6C2D0]/45" />
                          <span className="absolute -inset-4 rounded-full border border-[#E06C8E]/25" />
                        </>
                      )}
                      <div className="relative h-48 w-48 overflow-hidden rounded-full border-2 border-[#E06C8E]/40 bg-[#FDEFF3] shadow-[0_24px_60px_-20px_rgba(184,62,100,0.45)]">
                        <Image
                          src={siteConfig.music.cover}
                          alt={siteConfig.music.title}
                          width={192}
                          height={192}
                          className={`h-full w-full object-cover ${
                            isPlaying && !prefersReduced ? "animate-spin-slow" : ""
                          }`}
                        />
                      </div>
                    </div>

                    <span className="font-mono-label text-xs tracking-[0.22em] text-[#B83E64] uppercase">
                      青春コンプレックス · audio
                    </span>
                    <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#1A1517] sm:text-4xl">
                      {siteConfig.music.title}
                    </h2>
                    <p className="font-mono-label mt-1 text-sm text-[#5C4F54]">
                      {siteConfig.music.artist}
                    </p>

                    <div className="mt-8 flex w-72 items-center gap-3 sm:w-96">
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
                      />
                      <span className="font-mono-label w-9 text-right text-[11px] text-[#5C4F54]">
                        {formatTime(duration)}
                      </span>
                    </div>

                    <div className="mt-6 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={isMuted ? "unmute" : "mute"}
                        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E06C8E]/30 bg-white text-[#5C4F54] transition hover:text-[#1A1517]"
                      >
                        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={togglePlay}
                        aria-label={isPlaying ? "pause" : "play"}
                        className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[#1A1517] text-white shadow-lg transition hover:bg-[#B83E64]"
                      >
                        {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-[1px]" />}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>,
          document.body
        )}
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useAudio } from "./AudioProvider";
import { siteConfig } from "@/config/site";

export function IntroGate() {
  const { entered, soundEnabled, toggleSoundPreference, enterSite } = useAudio();
  const prefersReduced = useReducedMotion();
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const HOLD_MS = 1100;

  useEffect(() => {
    if (!holding) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setProgress(0);
      return;
    }

    startRef.current = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const pct = Math.min(1, elapsed / HOLD_MS);
      setProgress(pct);
      if (pct >= 1) {
        setHolding(false);
        enterSite();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [holding, enterSite]);

  return (
    <AnimatePresence>
      {!entered && (
        <motion.div
          key="intro-gate"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: prefersReduced ? 1 : 1.03 }}
          transition={{ duration: prefersReduced ? 0.15 : 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF7F8] px-6 select-none"
          role="dialog"
          aria-modal="true"
          aria-label="welcome gate"
        >
          {/* Expanding sakura bloom orb while holding */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full bg-[radial-gradient(circle,rgba(246,194,208,0.65)_0%,rgba(224,108,142,0.22)_50%,transparent_72%)] transition-transform duration-75"
            style={{
              width: "340px",
              height: "340px",
              transform: `scale(${0.45 + progress * 2.4})`,
              opacity: 0.25 + progress * 0.75,
            }}
          />

          <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
            <span className="font-mono-label mb-3 inline-flex items-center gap-2 rounded-full border border-[#E06C8E]/30 bg-white/80 px-3 py-1 text-[11px] tracking-[0.2em] text-[#B83E64] uppercase">
              <span>ようこそ</span>
              <span aria-hidden="true">·</span>
              <span>{siteConfig.handle}</span>
            </span>

            {/* Hold interactive trigger */}
            <button
              type="button"
              onPointerDown={() => setHolding(true)}
              onPointerUp={() => setHolding(false)}
              onPointerLeave={() => setHolding(false)}
              onPointerCancel={() => setHolding(false)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  if (prefersReduced) {
                    enterSite();
                  } else {
                    setHolding(true);
                  }
                }
              }}
              onKeyUp={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  setHolding(false);
                }
              }}
              className="group relative mt-4 flex h-44 w-44 cursor-pointer flex-col items-center justify-center rounded-full border border-[#E06C8E]/35 bg-white/85 shadow-[0_12px_40px_-14px_rgba(184,62,100,0.28)] transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B83E64] active:scale-95"
            >
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                viewBox="0 0 120 120"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="56"
                  fill="none"
                  stroke="rgba(224,108,142,0.16)"
                  strokeWidth="2.5"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="56"
                  fill="none"
                  stroke="#E06C8E"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 56}
                  strokeDashoffset={2 * Math.PI * 56 * (1 - progress)}
                />
              </svg>

              <span className="font-mono-label text-xs tracking-[0.26em] text-[#1A1517]">
                {holding ? "don't let go" : "hold to enter"}
              </span>
              <span
                aria-hidden="true"
                className="font-mono-label mt-1.5 text-[10px] tracking-[0.18em] text-[#B83E64]"
              >
                {Math.round(progress * 100)}%
              </span>
            </button>

            <div className="my-7 h-px w-44 bg-gradient-to-r from-transparent via-[#E06C8E]/40 to-transparent" />

            {/* Sound toggle */}
            <button
              type="button"
              onClick={toggleSoundPreference}
              aria-pressed={soundEnabled}
              className="font-mono-label inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#E06C8E]/25 bg-white/75 px-4 py-1.5 text-xs tracking-[0.14em] text-[#5C4F54] transition hover:border-[#E06C8E]/55 hover:text-[#1A1517] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B83E64]"
            >
              <span className="inline-flex h-3 items-end gap-[2px]" aria-hidden="true">
                <span
                  className={`w-[2px] rounded-full bg-[#B83E64] transition-all ${
                    soundEnabled ? "h-3" : "h-1 opacity-40"
                  }`}
                />
                <span
                  className={`w-[2px] rounded-full bg-[#B83E64] transition-all ${
                    soundEnabled ? "h-2" : "h-1 opacity-40"
                  }`}
                />
                <span
                  className={`w-[2px] rounded-full bg-[#B83E64] transition-all ${
                    soundEnabled ? "h-3" : "h-1 opacity-40"
                  }`}
                />
              </span>
              <span>{soundEnabled ? "sound on" : "sound off"}</span>
            </button>

            {/* Quick keyboard / reduced-motion bypass */}
            <button
              type="button"
              onClick={enterSite}
              className="font-mono-label mt-4 cursor-pointer text-[11px] tracking-[0.12em] text-[#5C4F54] underline decoration-[#E06C8E]/40 underline-offset-4 transition hover:text-[#B83E64]"
            >
              or click to skip gate
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

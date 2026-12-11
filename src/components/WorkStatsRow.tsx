"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import type { WorkStat } from "@/config/site";

function CountUpNumber({
  target,
  prefix = "",
  suffix = "",
  decimals = 0,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReduced) {
      setDisplay(target);
      return;
    }

    const duration = 850;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(target * eased);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, prefersReduced, target]);

  const formatted =
    decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();

  return (
    <span
      ref={ref}
      className="font-display text-3xl font-extrabold tracking-tight text-[#1A1517] sm:text-4xl"
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function WorkStatsRow({
  stats,
  compact = false,
}: {
  stats: WorkStat[];
  compact?: boolean;
}) {
  const needsTiktok = stats.some((s) => Boolean(s.liveMetric));
  const [tiktokStats, setTiktokStats] = useState<{
    followers: number;
    likes: number;
    live: boolean;
  } | null>(null);

  useEffect(() => {
    if (!needsTiktok) return;
    let active = true;
    fetch("/api/tiktok")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setTiktokStats(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [needsTiktok]);

  const colClass =
    stats.length === 2
      ? "grid-cols-1 gap-4 sm:grid-cols-2"
      : "grid-cols-2 gap-4 sm:grid-cols-3";

  return (
    <div
      className={`grid ${colClass} border-y border-[#E06C8E]/15 ${
        compact ? "py-4" : "py-5"
      }`}
    >
      {stats.map((st) => {
        const liveVal =
          st.liveMetric === "tiktokFollowers"
            ? tiktokStats?.followers ?? st.value ?? 0
            : st.liveMetric === "tiktokLikes"
            ? tiktokStats?.likes ?? st.value ?? 0
            : st.value;

        return (
          <div
            key={st.label}
            className={
              st.textValue && stats.length === 3 ? "col-span-2 sm:col-span-1" : ""
            }
          >
            {st.textValue ? (
              <p className="font-display text-lg leading-tight font-extrabold tracking-tight text-[#1A1517] sm:text-xl">
                {st.textValue}
              </p>
            ) : (
              <CountUpNumber
                target={liveVal ?? 0}
                prefix={st.prefix}
                suffix={st.suffix}
                decimals={st.decimals}
              />
            )}
            <p className="font-mono-label mt-1 flex items-center gap-1.5 text-[10px] tracking-[0.08em] text-[#5C4F54] uppercase">
              {st.liveMetric && (
                <span
                  title={tiktokStats?.live ? "live from tiktok" : "synced snapshot"}
                  className="inline-block h-1.5 w-1.5 rounded-full bg-[#E06C8E]"
                />
              )}
              <span>{st.label}</span>
            </p>
          </div>
        );
      })}
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { siteConfig } from "@/config/site";
import { VisitorsCard } from "./VisitorsCard";
import { WeatherCard } from "./WeatherCard";
import { DiscordCard } from "./DiscordCard";
import { GithubCard } from "./GithubCard";
import { TopSongsCard } from "./TopSongsCard";

const GlobeCard = dynamic(
  () => import("./GlobeCard").then((m) => m.GlobeCard),
  {
    ssr: false,
    loading: () => (
      <div className="shoji-card flex h-full min-h-[340px] items-center justify-center rounded-3xl p-5">
        <span className="font-mono-label text-xs text-[#5C4F54]">loading 3d globe...</span>
      </div>
    ),
  }
);

export function NowSection({
  onDiscordStatus,
}: {
  onDiscordStatus?: (status: "online" | "idle" | "dnd" | "offline") => void;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [temp, setTemp] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const reduce = mounted && Boolean(prefersReduced);
  const globeScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.9, 1]);
  const globeOpacity = useTransform(scrollYProgress, [0, 0.35], reduce ? [1, 1] : [0.55, 1]);

  return (
    <section
      id="now"
      ref={sectionRef}
      className="relative z-20 mx-auto w-full max-w-[840px] px-5 pt-20 pb-14 sm:px-8 sm:pt-28"
    >
      <div className="mb-8 flex items-end justify-between border-b border-[#E06C8E]/20 pb-4">
        <div>
          <p className="font-mono-label text-xs tracking-[0.18em] text-[#B83E64] uppercase">
            今 · what&apos;s happening, live
          </p>
          <h2 className="font-display mt-1 text-5xl font-extrabold tracking-tight text-[#1A1517] sm:text-6xl">
            now<span className="text-[#E06C8E]">.</span>
          </h2>
        </div>
        <span className="font-mono-label hidden text-xs text-[#5C4F54] sm:inline">
          real-time telemetry
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
        {/* Scroll-linked 3D Globe */}
        <motion.div
          style={{ scale: globeScale, opacity: globeOpacity }}
          className="md:col-span-5"
        >
          <GlobeCard temp={temp} />
        </motion.div>

        {/* Right column: Visitors + Weather */}
        <div className="flex flex-col gap-5 md:col-span-7">
          <VisitorsCard />
          <WeatherCard onTempLoaded={setTemp} />
        </div>

        {/* Bottom row: YouTube Music + Discord full width, Top 3 Songs Today (and optional GitHub toggle) */}
        <div className="md:col-span-12">
          <DiscordCard onStatusChange={onDiscordStatus} />
        </div>
        {siteConfig.widgets.showTopSongs && (
          <div className="md:col-span-12">
            <TopSongsCard />
          </div>
        )}
        {siteConfig.widgets.showGithubContributions && (
          <div className="md:col-span-12">
            <GithubCard />
          </div>
        )}
      </div>
    </section>
  );
}

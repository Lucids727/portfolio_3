"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { siteConfig } from "@/config/site";

export function StackSection() {
  const ref = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const reduce = mounted && Boolean(prefersReduced);
  const xShift = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [20, -20]);

  return (
    <section
      id="stack"
      ref={ref}
      className="cv-auto relative z-20 mx-auto w-full max-w-[840px] px-5 pt-16 pb-16 sm:px-8 sm:pt-24"
    >
      <div className="mb-8 flex items-end justify-between border-b border-[#E06C8E]/20 pb-4">
        <div>
          <p className="font-mono-label text-xs tracking-[0.18em] text-[#B83E64] uppercase">
            道具 · tools &amp; languages
          </p>
          <h2 className="font-display mt-1 text-5xl font-extrabold tracking-tight text-[#1A1517] sm:text-6xl">
            stack<span className="text-[#E06C8E]">.</span>
          </h2>
        </div>
        <span className="font-mono-label hidden text-xs text-[#5C4F54] sm:inline">
          hardware &amp; software
        </span>
      </div>

      {/* Infinite Tech Icon Marquee */}
      <motion.div
        style={{ x: xShift }}
        className="marquee-wrapper mb-8 overflow-hidden rounded-3xl border border-[#E06C8E]/20 bg-white/90 py-4"
      >
        <div className="animate-marquee flex items-center gap-3 px-3">
          {[...siteConfig.stack, ...siteConfig.stack].map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="flex shrink-0 items-center gap-2.5 rounded-full border border-[#E06C8E]/25 bg-[#FAF7F8] px-3.5 py-1.5"
            >
              <span
                style={{ backgroundColor: item.accent }}
                className="font-mono-label flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
              >
                {item.short}
              </span>
              <span className="font-mono-label text-xs font-medium text-[#1A1517]">
                {item.name}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Hairline-separated list */}
      <div className="shoji-card divide-y divide-[#E06C8E]/15 rounded-3xl px-5 sm:px-7">
        {siteConfig.stack.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-4 py-3.5 transition hover:translate-x-1"
          >
            <div className="flex items-center gap-3">
              <span
                style={{ backgroundColor: item.accent }}
                className="font-mono-label flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold text-white"
              >
                {item.short}
              </span>
              <span className="text-sm font-medium text-[#1A1517] sm:text-base">
                {item.name}
              </span>
            </div>
            <span className="font-mono-label text-right text-xs text-[#5C4F54]">
              {item.category}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

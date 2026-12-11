"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { siteConfig, type WorkStat } from "@/config/site";
import { WorkMockup } from "./WorkMockups";

function CountUpStat({ stat }: { stat: WorkStat }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReduced) {
      setDisplay(stat.value);
      return;
    }

    const duration = 850;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(stat.value * eased);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(stat.value);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, prefersReduced, stat.value]);

  const formatted =
    stat.decimals && stat.decimals > 0
      ? display.toFixed(stat.decimals)
      : Math.round(display).toString();

  return (
    <span ref={ref} className="font-display text-3xl font-extrabold tracking-tight text-[#1A1517] sm:text-4xl">
      {stat.prefix || ""}
      {formatted}
      {stat.suffix || ""}
    </span>
  );
}

export function WorkSection() {
  return (
    <section
      id="work"
      className="cv-auto relative z-20 mx-auto w-full max-w-[840px] px-5 pt-16 pb-16 sm:px-8 sm:pt-24"
    >
      <div className="mb-10 flex items-end justify-between border-b border-[#E06C8E]/20 pb-4">
        <div>
          <p className="font-mono-label text-xs tracking-[0.18em] text-[#B83E64] uppercase">
            仕事 · selected work &amp; pursuits
          </p>
          <h2 className="font-display mt-1 text-5xl font-extrabold tracking-tight text-[#1A1517] sm:text-6xl">
            work<span className="text-[#E06C8E]">.</span>
          </h2>
        </div>
        <span className="font-mono-label hidden text-xs text-[#5C4F54] sm:inline">
          01 — 0{siteConfig.work.length}
        </span>
      </div>

      <div className="space-y-8">
        {siteConfig.work.map((item) => (
          <article
            key={item.slug}
            style={{ backgroundColor: item.tint }}
            className="relative overflow-hidden rounded-3xl border border-[#E06C8E]/25 p-6 transition hover:border-[#E06C8E]/50 sm:p-8"
          >
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
              {/* Left Copy & KPIs */}
              <div className="md:col-span-7">
                <div className="font-mono-label flex items-center gap-3 text-xs">
                  <span className="font-semibold text-[#B83E64]">{item.index}</span>
                  <span className="text-[#5C4F54]">·</span>
                  <span className="text-[#5C4F54]">{item.role}</span>
                </div>

                <h3 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#1A1517] sm:text-4xl">
                  {item.title}
                  <span style={{ color: item.accent }}>.</span>
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#5C4F54] sm:text-base">
                  {item.description}
                </p>

                {/* Animated Stats */}
                <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[#E06C8E]/15 py-4">
                  {item.stats.map((st) => (
                    <div key={st.label}>
                      <CountUpStat stat={st} />
                      <p className="font-mono-label mt-1 text-[10px] tracking-[0.08em] text-[#5C4F54] uppercase">
                        {st.label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Tags */}
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono-label rounded-full border border-[#E06C8E]/25 bg-white/80 px-2.5 py-0.5 text-[11px] text-[#5C4F54]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* CTAs */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/work/${item.slug}`}
                    className="font-mono-label inline-flex items-center gap-2 rounded-full bg-[#1A1517] px-4 py-2 text-xs text-white transition hover:bg-[#B83E64]"
                  >
                    <span>the story</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  {item.liveUrl && (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-label inline-flex items-center gap-1.5 rounded-full border border-[#E06C8E]/35 bg-white/85 px-4 py-2 text-xs text-[#1A1517] transition hover:border-[#B83E64] hover:text-[#B83E64]"
                    >
                      <span>{item.liveLabel || "visit"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Right Mockup */}
              <div className="md:col-span-5">
                <WorkMockup type={item.mockupType} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

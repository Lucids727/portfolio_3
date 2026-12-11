"use client";

import { ArrowUp } from "lucide-react";
import { siteConfig } from "@/config/site";
import { smoothScrollTo } from "@/lib/scroll";

export function FooterSection() {
  return (
    <footer
      id="contact"
      className="cv-auto relative z-20 mx-auto w-full max-w-[840px] overflow-hidden px-5 pt-14 pb-24 sm:px-8"
    >
      <div className="shoji-card relative overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-10">
        <span
          aria-hidden="true"
          className="font-display pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-7xl font-extrabold tracking-tight text-[#E06C8E]/10 select-none sm:text-9xl"
        >
          {siteConfig.handle}
        </span>

        <div className="relative z-10 flex flex-col items-center">
          <span className="font-mono-label text-xs tracking-[0.2em] text-[#B83E64] uppercase">
            またね · open for 2027 internship
          </span>
          <h2 className="font-display mt-2 text-4xl font-extrabold tracking-tight text-[#1A1517] sm:text-5xl">
            say hi<span className="text-[#E06C8E]">.</span>
          </h2>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={`mailto:${siteConfig.links.email}`}
              className="font-mono-label rounded-full border border-[#E06C8E]/30 bg-white px-4 py-2 text-xs text-[#1A1517] transition hover:border-[#B83E64] hover:bg-[#FDEFF3]"
            >
              email · {siteConfig.links.email}
            </a>
            <a
              href={siteConfig.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-label rounded-full border border-[#E06C8E]/30 bg-white px-4 py-2 text-xs text-[#1A1517] transition hover:border-[#B83E64] hover:bg-[#FDEFF3]"
            >
              github/Lucids727 ↗
            </a>
            <a
              href={siteConfig.discord.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-label rounded-full border border-[#E06C8E]/30 bg-white px-4 py-2 text-xs text-[#1A1517] transition hover:border-[#B83E64] hover:bg-[#FDEFF3]"
            >
              discord · {siteConfig.links.discordLabel} ↗
            </a>
            <a
              href={siteConfig.links.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-label rounded-full border border-[#E06C8E]/30 bg-white px-4 py-2 text-xs text-[#1A1517] transition hover:border-[#B83E64] hover:bg-[#FDEFF3]"
            >
              tiktok {siteConfig.links.tiktokHandle} ↗
            </a>
          </div>

          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              smoothScrollTo(0, 1100);
            }}
            className="font-mono-label group mt-8 inline-flex items-center gap-2 rounded-full bg-[#1A1517] px-5 py-2.5 text-xs text-white transition hover:-translate-y-0.5 hover:bg-[#B83E64]"
          >
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
            <span>back to the start</span>
          </a>

          <p className="font-mono-label mt-6 text-[11px] text-[#5C4F54]">
            {siteConfig.handle} · ho chi minh city · built with next.js
          </p>
        </div>
      </div>
    </footer>
  );
}

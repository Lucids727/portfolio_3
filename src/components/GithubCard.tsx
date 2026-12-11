"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/config/site";

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface GithubPayload {
  username: string;
  degraded: boolean;
  totalContributions: number;
  longestStreak: number;
  bestDay: { date: string; count: number };
  lastCommitDate: string;
  weeks: ContributionDay[][];
}

const LEVEL_CLASSES: Record<number, string> = {
  0: "bg-[#FDEFF3]",
  1: "bg-[#F9D2DE]",
  2: "bg-[#F1A3BB]",
  3: "bg-[#E06C8E]",
  4: "bg-[#B83E64]",
};

export function GithubCard() {
  const [gh, setGh] = useState<GithubPayload | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/github")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: GithubPayload | null) => {
        if (active && data) setGh(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="shoji-card min-h-[210px] rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono-label text-[11px] tracking-[0.14em] text-[#5C4F54] uppercase">
          github · contributions
        </span>
        <a
          href={siteConfig.github.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono-label inline-flex items-center gap-1 rounded-full border border-[#E06C8E]/30 bg-white/85 px-2.5 py-0.5 text-[11px] text-[#B83E64] transition hover:border-[#B83E64]"
        >
          <span>@{siteConfig.github.username}</span>
          <ArrowUpRight className="h-3 w-3" />
        </a>
      </div>

      {/* Heatmap */}
      <div className="mt-4 overflow-x-auto pb-1">
        {gh && gh.weeks.length > 0 ? (
          <div className="inline-flex gap-1" role="img" aria-label="github contribution heatmap">
            {gh.weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1">
                {week.map((day) => (
                  <span
                    key={day.date}
                    title={`${day.date}: ${day.count} contributions`}
                    className={`h-2.5 w-2.5 rounded-[3px] ${LEVEL_CLASSES[day.level] ?? LEVEL_CLASSES[0]}`}
                  />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-20 items-center justify-center rounded-2xl border border-dashed border-[#E06C8E]/30 bg-[#FDEFF3]/50 px-4 text-center">
            <p className="font-mono-label text-xs text-[#5C4F54]">
              {gh?.degraded
                ? "github calendar offline — visit github.com/Lucids727 directly."
                : "loading contribution calendar..."}
            </p>
          </div>
        )}
      </div>

      {/* Metrics */}
      <div className="font-mono-label mt-4 grid grid-cols-3 gap-2 border-t border-[#E06C8E]/15 pt-3 text-xs">
        <div>
          <p className="text-[10px] text-[#5C4F54] uppercase">last year</p>
          <p className="mt-0.5 font-semibold text-[#1A1517]">
            {gh ? gh.totalContributions : "--"}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-[#5C4F54] uppercase">longest streak</p>
          <p className="mt-0.5 font-semibold text-[#1A1517]">
            {gh ? `${gh.longestStreak}d` : "--"}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-[#5C4F54] uppercase">best day</p>
          <p className="mt-0.5 font-semibold text-[#1A1517]">
            {gh ? gh.bestDay.count : "--"}
          </p>
        </div>
      </div>
    </div>
  );
}

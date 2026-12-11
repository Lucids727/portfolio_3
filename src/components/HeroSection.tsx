"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowDown, Check, Copy, Mail } from "lucide-react";
import { getAgeFromBirthday, siteConfig } from "@/config/site";
import { smoothScrollToId } from "@/lib/scroll";
import { MusicPlayer } from "./MusicPlayer";

function getLocalHcmTime(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: siteConfig.location.timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

export function HeroSection({
  discordStatus = "offline",
}: {
  discordStatus?: "online" | "idle" | "dnd" | "offline";
}) {
  const [timeStr, setTimeStr] = useState("--:--");
  const [age, setAge] = useState<number>(() =>
    getAgeFromBirthday(siteConfig.birthday, siteConfig.location.timezone)
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const updateClockAndAge = () => {
      setTimeStr(getLocalHcmTime());
      setAge(getAgeFromBirthday(siteConfig.birthday, siteConfig.location.timezone));
    };
    updateClockAndAge();
    const id = setInterval(updateClockAndAge, 15_000);
    return () => clearInterval(id);
  }, []);

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const statusColor =
    discordStatus === "online"
      ? "bg-emerald-500"
      : discordStatus === "idle"
      ? "bg-amber-400"
      : discordStatus === "dnd"
      ? "bg-rose-500"
      : "bg-[#B83E64]/40";

  return (
    <header
      id="top"
      className="relative z-20 mx-auto flex min-h-[88svh] w-full max-w-[840px] flex-col justify-between px-5 pt-7 pb-12 sm:px-8 sm:pt-10"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#E06C8E]/40 bg-[#FDEFF3] shadow-sm">
            <Image
              src={siteConfig.avatar}
              alt={`${siteConfig.handle} sakura cat avatar`}
              width={44}
              height={44}
              priority
              sizes="44px"
              className="h-full w-full object-cover"
            />
            <span
              title={`discord: ${discordStatus}`}
              className={`absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-[#FAF7F8] ${statusColor}`}
            />
          </div>
          <div>
            <p className="font-mono-label text-xs text-[#1A1517]">
              {siteConfig.location.city} · {timeStr}
            </p>
            <p className="font-mono-label text-[11px] text-[#5C4F54]">
              {siteConfig.location.country} · uit ce {siteConfig.classYear}
            </p>
          </div>
        </div>

        <a
          href="#now"
          onClick={(e) => {
            e.preventDefault();
            smoothScrollToId("now", 850);
          }}
          className="font-mono-label inline-flex items-center gap-2 rounded-full border border-[#E06C8E]/30 bg-white/80 px-3.5 py-1.5 text-xs text-[#5C4F54] transition hover:border-[#E06C8E] hover:text-[#1A1517]"
        >
          <span className={`h-2 w-2 rounded-full ${statusColor}`} />
          <span>{discordStatus} on discord</span>
        </a>
      </div>

      {/* Main Centerpiece */}
      <div className="my-auto py-10 sm:py-14">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E06C8E]/25 bg-[#FDEFF3]/85 px-3 py-1">
          <span className="font-mono-label text-[11px] tracking-[0.16em] text-[#B83E64]">
            {siteConfig.jpStamp} · {age}yo · internship 2027
          </span>
        </div>

        <h1 className="font-display sakura-gradient-text text-6xl leading-[0.95] font-extrabold tracking-tight sm:text-8xl">
          {siteConfig.handle}
          <span className="text-[#E06C8E]">.</span>
        </h1>

        <p className="mt-4 text-lg font-medium text-[#1A1517] sm:text-xl">
          {siteConfig.oneLiner}
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C4F54] sm:text-base">
          {age}yo, {siteConfig.about}
        </p>

        {/* Link Pill Bar */}
        <nav
          aria-label="social and contact links"
          className="mt-6 flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => copyText("email", siteConfig.links.email)}
            className="font-mono-label inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E06C8E]/30 bg-white/85 px-3.5 py-1.5 text-xs text-[#1A1517] transition hover:border-[#B83E64] hover:bg-[#FDEFF3]"
          >
            {copiedKey === "email" ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#B83E64]" />
                <span>copied email</span>
              </>
            ) : (
              <>
                <Mail className="h-3.5 w-3.5 text-[#B83E64]" />
                <span>{siteConfig.links.email}</span>
              </>
            )}
          </button>

          <a
            href={siteConfig.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-label inline-flex items-center gap-1.5 rounded-full border border-[#E06C8E]/30 bg-white/85 px-3.5 py-1.5 text-xs text-[#1A1517] transition hover:border-[#B83E64] hover:bg-[#FDEFF3]"
          >
            <span>github/Lucids727</span>
            <span aria-hidden="true">↗</span>
          </a>

          <button
            type="button"
            onClick={() => copyText("discord", siteConfig.links.discordLabel)}
            className="font-mono-label inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E06C8E]/30 bg-white/85 px-3.5 py-1.5 text-xs text-[#1A1517] transition hover:border-[#B83E64] hover:bg-[#FDEFF3]"
          >
            {copiedKey === "discord" ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#B83E64]" />
                <span>copied discord</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#B83E64]" />
                <span>discord · {siteConfig.links.discordLabel}</span>
              </>
            )}
          </button>

          <a
            href={siteConfig.links.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-label inline-flex items-center gap-1.5 rounded-full border border-[#E06C8E]/30 bg-white/85 px-3.5 py-1.5 text-xs text-[#1A1517] transition hover:border-[#B83E64] hover:bg-[#FDEFF3]"
          >
            <span>tiktok {siteConfig.links.tiktokHandle}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </nav>

        {/* Inline Music Player */}
        <div className="mt-7">
          <MusicPlayer />
        </div>
      </div>

      {/* Scroll Down Cue */}
      <div className="flex items-center justify-between pt-2">
        <a
          href="#now"
          onClick={(e) => {
            e.preventDefault();
            smoothScrollToId("now", 850);
          }}
          className="font-mono-label group inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#5C4F54] transition hover:text-[#B83E64]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E06C8E]/35 bg-white/80 transition-transform duration-300 group-hover:translate-y-1">
            <ArrowDown className="h-3.5 w-3.5 text-[#B83E64]" />
          </span>
          <span>scroll down</span>
        </a>
        <span className="font-mono-label text-[11px] text-[#5C4F54]">
          ho chi minh city · 10.82°N
        </span>
      </div>
    </header>
  );
}

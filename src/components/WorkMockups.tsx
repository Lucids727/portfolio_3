"use client";

import { useState } from "react";
import { ArrowUpRight, BookOpen, Terminal } from "lucide-react";
import { siteConfig } from "@/config/site";

export function WorkMockup({ type }: { type: "tiktok" | "coursework" | "teaching" }) {
  const [activeTab, setActiveTab] = useState(0);

  if (type === "tiktok") {
    const videos = siteConfig.tiktokPinnedVideos;
    const current = videos[activeTab] ?? videos[0];

    return (
      <div className="mx-auto w-full max-w-[290px] rounded-[30px] border border-[#E06C8E]/35 bg-[#1A1517] p-3 text-white shadow-lg">
        <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1">
            {videos.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setActiveTab(idx)}
                aria-label={`watch pinned edit ${v.label}: ${v.title}`}
                className={`font-mono-label cursor-pointer rounded-full px-2 py-0.5 text-[10px] transition ${
                  activeTab === idx
                    ? "bg-[#E06C8E] font-semibold text-white"
                    : "bg-white/10 text-white/75 hover:bg-white/20"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <span className="font-mono-label text-[10px] text-[#F6C2D0]">
            pinned · 9:16
          </span>
        </div>

        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-black">
          <iframe
            key={current.id}
            src={`https://www.tiktok.com/player/v1/${current.id}?music_info=1&description=0&rel=0`}
            title={`TikTok edit: ${current.title}`}
            loading="lazy"
            allow="fullscreen; autoplay; encrypted-media"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
          <p className="font-mono-label truncate text-[10px] text-white/80">
            {current.title}
          </p>
          <a
            href={current.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`open ${current.title} on tiktok`}
            className="font-mono-label inline-flex shrink-0 items-center gap-0.5 text-[10px] text-[#F6C2D0] hover:underline"
          >
            <span>tiktok</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    );
  }

  if (type === "coursework") {
    return (
      <div className="w-full rounded-2xl border border-[#E06C8E]/30 bg-[#1A1517] p-4 text-white shadow-md">
        <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            <Terminal className="h-3.5 w-3.5 text-[#F6C2D0]" />
            <span className="font-mono-label text-[11px] text-[#F6C2D0]">
              uit_ce_lab.sv
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab((p) => (p === 0 ? 1 : 0))}
            className="font-mono-label cursor-pointer rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] text-white/90 transition hover:bg-[#B83E64]"
          >
            {activeTab === 0 ? "show c++" : "show rtl"}
          </button>
        </div>

        {activeTab === 0 ? (
          <pre className="font-mono-label overflow-x-auto text-[11px] leading-relaxed text-white/90">
{`module alu_pipe (
  input  logic clk, rst_n,
  input  logic [31:0] a, b,
  output logic [31:0] y
);
  always_ff @(posedge clk)
    if (!rst_n) y <= 32'd0;
    else        y <= a + b;
endmodule`}
          </pre>
        ) : (
          <pre className="font-mono-label overflow-x-auto text-[11px] leading-relaxed text-white/90">
{`// deterministic ring buffer
template <size_t N>
struct RingBuffer {
  uint32_t data[N];
  size_t head = 0, tail = 0;
  bool push(uint32_t v) { ... }
};`}
          </pre>
        )}

        {/* Simulated logic waveform */}
        <div className="mt-3 rounded-xl bg-white/5 p-2.5">
          <div className="font-mono-label mb-1 flex justify-between text-[10px] text-[#F6C2D0]">
            <span>clk</span>
            <span>posedge sync</span>
          </div>
          <svg viewBox="0 0 220 24" className="h-5 w-full" aria-hidden="true">
            <polyline
              fill="none"
              stroke="#E06C8E"
              strokeWidth="1.8"
              points="0,20 18,20 18,4 36,4 36,20 54,20 54,4 72,4 72,20 90,20 90,4 108,4 108,20 126,20 126,4 144,4 144,20 162,20 162,4 180,4 180,20 198,20 198,4 220,4"
            />
          </svg>
        </div>
      </div>
    );
  }

  // English teaching & IELTS 7.5 card
  const focusAreas = [
    { name: "conversation", note: "natural everyday speaking, flow & confidence" },
    { name: "pronunciation", note: "clear articulation, stress & phrasing tweaks" },
    { name: "work inquiries", note: "1-on-1 or class tutoring — reach out by email" },
  ];
  const selected = focusAreas[activeTab] ?? focusAreas[0];

  return (
    <div className="w-full rounded-2xl border border-[#E06C8E]/30 bg-white/90 p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-[#E06C8E]/15 pb-2.5">
        <span className="font-mono-label inline-flex items-center gap-1.5 text-[11px] text-[#B83E64]">
          <BookOpen className="h-3.5 w-3.5" />
          communicative english
        </span>
        <span className="font-mono-label rounded-full bg-[#FDEFF3] px-2 py-0.5 text-[10px] text-[#B83E64]">
          ielts 7.5
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {focusAreas.map((s, idx) => (
          <button
            key={s.name}
            type="button"
            onClick={() => setActiveTab(idx)}
            className={`font-mono-label cursor-pointer rounded-full px-2.5 py-1 text-[11px] transition ${
              activeTab === idx
                ? "bg-[#1A1517] text-white"
                : "border border-[#E06C8E]/25 bg-[#FAF7F8] text-[#5C4F54] hover:border-[#B83E64]"
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-[#E06C8E]/20 bg-[#FDEFF3]/60 p-3">
        <p className="font-mono-label text-[10px] tracking-[0.12em] text-[#B83E64] uppercase">
          focus · {selected.name}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#1A1517]">{selected.note}</p>
        <a
          href={`mailto:${siteConfig.links.email}?subject=Communicative%20English%20Inquiry`}
          className="font-mono-label mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#B83E64] underline decoration-[#E06C8E]/50 underline-offset-4 hover:text-[#1A1517]"
        >
          <span>{siteConfig.links.email}</span>
          <ArrowUpRight className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}

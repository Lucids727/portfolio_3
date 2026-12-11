"use client";

import { useState } from "react";
import { Film, Play, Terminal, BookOpen } from "lucide-react";

export function WorkMockup({ type }: { type: "tiktok" | "coursework" | "teaching" }) {
  const [activeTab, setActiveTab] = useState(0);

  if (type === "tiktok") {
    const clips = [
      { title: "jdm night roller", tag: "cars · 60fps", duration: "0:18" },
      { title: "custom 65% thock", tag: "gadgets · foley", duration: "0:24" },
    ];
    const clip = clips[activeTab] ?? clips[0];
    return (
      <div className="mx-auto w-full max-w-[260px] rounded-[28px] border border-[#E06C8E]/35 bg-[#1A1517] p-3 text-white shadow-lg">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="font-mono-label text-[10px] text-[#F6C2D0]">@lucids727</span>
          <span className="font-mono-label text-[10px] text-white/60">9:16 edit</span>
        </div>

        <div className="relative flex aspect-[9/12] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#2B1F24] via-[#4A2533] to-[#B83E64] p-3.5">
          <div className="flex items-center justify-between">
            <span className="font-mono-label rounded-full bg-black/40 px-2 py-0.5 text-[10px] text-[#F6C2D0]">
              {clip.tag}
            </span>
            <Film className="h-3.5 w-3.5 text-white/80" />
          </div>

          <div className="my-auto flex flex-col items-center text-center">
            <button
              type="button"
              onClick={() => setActiveTab((p) => (p === 0 ? 1 : 0))}
              aria-label="switch preview clip"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#1A1517] shadow transition hover:scale-105"
            >
              <Play className="h-4 w-4 translate-x-[1px]" />
            </button>
            <p className="mt-2.5 text-xs font-medium">{clip.title}</p>
            <p className="font-mono-label text-[10px] text-white/75">
              click to switch reel · {clip.duration}
            </p>
          </div>

          {/* Mini timeline bars */}
          <div className="space-y-1">
            <div className="flex gap-1">
              <span className="h-1.5 flex-[2] rounded-full bg-[#F6C2D0]" />
              <span className="h-1.5 flex-1 rounded-full bg-white/65" />
              <span className="h-1.5 flex-[3] rounded-full bg-[#E06C8E]" />
            </div>
            <div className="flex gap-1">
              <span className="h-1 flex-[3] rounded-full bg-white/35" />
              <span className="h-1 flex-[2] rounded-full bg-[#F6C2D0]/70" />
            </div>
          </div>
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
  const skills = [
    { name: "speaking", note: "fluency, pronunciation & natural phrasing" },
    { name: "writing", note: "task 1 data synthesis & task 2 argument flow" },
    { name: "listening", note: "distractor spotting & quick note-taking" },
    { name: "reading", note: "skimming technical passages under pressure" },
  ];
  const selected = skills[activeTab] ?? skills[0];

  return (
    <div className="w-full rounded-2xl border border-[#E06C8E]/30 bg-white/90 p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-[#E06C8E]/15 pb-2.5">
        <span className="font-mono-label inline-flex items-center gap-1.5 text-[11px] text-[#B83E64]">
          <BookOpen className="h-3.5 w-3.5" />
          ielts 7.5 · study module
        </span>
        <span className="font-mono-label rounded-full bg-[#FDEFF3] px-2 py-0.5 text-[10px] text-[#B83E64]">
          part-time
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {skills.map((s, idx) => (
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
      </div>
    </div>
  );
}

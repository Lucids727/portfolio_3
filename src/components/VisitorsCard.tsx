"use client";

import { useEffect, useState } from "react";
import type { VisitorSnapshot } from "@/lib/store";

export function VisitorsCard() {
  const [data, setData] = useState<VisitorSnapshot>({
    hereNow: 1,
    totalToday: 1,
    countries: [{ code: "VN", name: "vietnam", count: 1 }],
  });

  useEffect(() => {
    let sessionId = "";
    try {
      sessionId = sessionStorage.getItem("lucids_sid") || "";
      if (!sessionId) {
        sessionId =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : "v-" + Math.random().toString(36).slice(2, 12);
        sessionStorage.setItem("lucids_sid", sessionId);
      }
    } catch {
      sessionId = "v-" + Math.random().toString(36).slice(2, 12);
    }

    const ping = async () => {
      try {
        const res = await fetch("/api/visitors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        if (res.ok) {
          const json = (await res.json()) as VisitorSnapshot;
          setData(json);
        }
      } catch {
        // silent fallback
      }
    };

    ping();
    const interval = setInterval(ping, 45_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="shoji-card grid min-h-[148px] grid-cols-1 gap-6 rounded-3xl p-5 sm:grid-cols-2">
      {/* Here now */}
      <div className="flex flex-col justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E06C8E] opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#B83E64]" />
          </span>
          <span className="font-mono-label text-[11px] tracking-[0.14em] text-[#5C4F54] uppercase">
            here now
          </span>
        </div>

        <div className="my-3 flex items-baseline gap-3">
          <span className="font-display text-5xl font-extrabold tracking-tight text-[#1A1517]">
            {data.hereNow}
          </span>
          <span className="font-mono-label text-xs text-[#5C4F54]">
            {data.hereNow === 1 ? "person viewing" : "people viewing"}
          </span>
        </div>

        <p className="font-mono-label text-[11px] text-[#5C4F54]">
          {data.totalToday} visit{data.totalToday === 1 ? "" : "s"} recorded today
        </p>
      </div>

      {/* Today breakdown */}
      <div className="flex flex-col justify-between border-t border-[#E06C8E]/15 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
        <span className="font-mono-label text-[11px] tracking-[0.14em] text-[#5C4F54] uppercase">
          today
        </span>
        <ul className="mt-3 space-y-2">
          {data.countries.slice(0, 4).map((c) => (
            <li
              key={c.code}
              className="font-mono-label flex items-center justify-between text-xs"
            >
              <span className="flex items-center gap-2 text-[#1A1517]">
                <span className="rounded bg-[#FDEFF3] px-1.5 py-0.5 text-[10px] text-[#B83E64]">
                  {c.code}
                </span>
                <span>{c.name}</span>
              </span>
              <span className="text-[#5C4F54]">{c.count}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Cloud, CloudRain, Droplets, Sun, Wind } from "lucide-react";

export interface WeatherPayload {
  city: string;
  degraded: boolean;
  temp: number;
  feelsLike: number;
  humidity: number;
  windKmh: number;
  isDay: boolean;
  condition: string;
  high: number;
  low: number;
  sunrise: string;
  sunset: string;
  hourly: {
    time: string;
    hourLabel: string;
    temp: number;
    precip: number;
    code: number;
  }[];
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

function getHcmMinutesNow(): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value || 12);
  const m = Number(parts.find((p) => p.type === "minute")?.value || 0);
  return h * 60 + m;
}

function evalDaylightArc(sunrise: string, sunset: string, nowMin: number) {
  const start = parseMinutes(sunrise || "06:00");
  const end = parseMinutes(sunset || "17:35");
  const span = Math.max(60, end - start);
  const isDaytime = nowMin >= start && nowMin <= end;
  const rawT = (nowMin - start) / span;
  const t = Math.max(0, Math.min(1, rawT));

  // Quadratic Bézier M 10 38 Q 130 -8 250 38
  const x0 = 10;
  const y0 = 38;
  const x1 = 130;
  const y1 = -8;
  const x2 = 250;
  const y2 = 38;

  const u = 1 - t;
  const sunX = u * u * x0 + 2 * u * t * x1 + t * t * x2;
  const sunY = u * u * y0 + 2 * u * t * y1 + t * t * y2;

  // Sub-curve control point from t=0..t via De Casteljau
  const qx = u * x0 + t * x1;
  const qy = u * y0 + t * y1;

  return {
    isDaytime,
    isBeforeSunrise: nowMin < start,
    t,
    sunX: Number(sunX.toFixed(1)),
    sunY: Number(sunY.toFixed(1)),
    elapsedPath: `M ${x0} ${y0} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${sunX.toFixed(1)} ${sunY.toFixed(1)}`,
  };
}

function WeatherGlyph({ code }: { code: number }) {
  if (code >= 51) return <CloudRain className="h-3.5 w-3.5 text-[#B83E64]" />;
  if (code <= 1) return <Sun className="h-3.5 w-3.5 text-[#E06C8E]" />;
  return <Cloud className="h-3.5 w-3.5 text-[#5C4F54]" />;
}

export function WeatherCard({
  onTempLoaded,
}: {
  onTempLoaded?: (temp: number) => void;
}) {
  const [weather, setWeather] = useState<WeatherPayload | null>(null);
  const [nowMin, setNowMin] = useState<number>(() => getHcmMinutesNow());

  useEffect(() => {
    let active = true;
    fetch("/api/weather")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: WeatherPayload | null) => {
        if (!active || !data) return;
        setWeather(data);
        onTempLoaded?.(data.temp);
      })
      .catch(() => {});

    const timer = window.setInterval(() => {
      setNowMin(getHcmMinutesNow());
    }, 60_000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [onTempLoaded]);

  const w = weather;
  const sunriseStr = w?.sunrise || "06:01";
  const sunsetStr = w?.sunset || "17:32";
  const arc = evalDaylightArc(sunriseStr, sunsetStr, nowMin);

  return (
    <div className="shoji-card min-h-[300px] rounded-3xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-mono-label text-[11px] tracking-[0.14em] text-[#5C4F54] uppercase">
            weather · {w?.city || "ho chi minh city"}
          </span>
          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-display text-5xl font-extrabold tracking-tight text-[#1A1517]">
              {w ? `${w.temp}°c` : "--°c"}
            </span>
            <span className="text-sm text-[#5C4F54]">
              {w ? w.condition : "loading forecast..."}
            </span>
          </div>
        </div>

        {w?.degraded && (
          <span className="font-mono-label rounded-full border border-[#E06C8E]/30 bg-[#FDEFF3] px-2.5 py-0.5 text-[10px] text-[#B83E64]">
            cached fallback
          </span>
        )}
      </div>

      {/* Telemetry row */}
      <div className="font-mono-label mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5C4F54]">
        <span>feels {w ? `${w.feelsLike}°` : "--"}</span>
        <span>
          hi {w ? `${w.high}°` : "--"} / lo {w ? `${w.low}°` : "--"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Wind className="h-3.5 w-3.5 text-[#B83E64]" />
          {w ? `${w.windKmh} km/h` : "--"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Droplets className="h-3.5 w-3.5 text-[#B83E64]" />
          {w ? `${w.humidity}%` : "--"}
        </span>
      </div>

      {/* Real-time Daylight Arc */}
      <div className="mt-5 rounded-2xl border border-[#E06C8E]/15 bg-[#FDEFF3]/55 px-4 py-3">
        <div className="font-mono-label flex items-center justify-between text-[11px] text-[#5C4F54]">
          <span>sunrise {sunriseStr}</span>
          <span className="text-[10px] text-[#B83E64]">
            {arc.isDaytime
              ? `${Math.round(arc.t * 100)}% daylight`
              : arc.isBeforeSunrise
              ? "before sunrise"
              : "after sunset"}
          </span>
          <span>sunset {sunsetStr}</span>
        </div>
        <svg viewBox="0 0 260 44" className="mt-1 h-9 w-full" aria-hidden="true">
          <path
            d="M 10 38 Q 130 -8 250 38"
            fill="none"
            stroke="rgba(224, 108, 142, 0.28)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          {arc.isDaytime && (
            <path
              d={arc.elapsedPath}
              fill="none"
              stroke="#E06C8E"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
          <circle
            cx={arc.isDaytime ? arc.sunX : arc.isBeforeSunrise ? 10 : 250}
            cy={arc.isDaytime ? arc.sunY : 38}
            r={arc.isDaytime ? 5.5 : 4}
            fill={arc.isDaytime ? "#E06C8E" : "#B83E64"}
            fillOpacity={arc.isDaytime ? 1 : 0.45}
          />
        </svg>
      </div>

      {/* Hourly strip */}
      {w && w.hourly.length > 0 && (
        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
          {w.hourly.map((hr) => (
            <div
              key={hr.time}
              className="flex flex-col items-center rounded-2xl border border-[#E06C8E]/15 bg-white/75 py-2 text-center"
            >
              <span className="font-mono-label text-[10px] text-[#5C4F54]">
                {hr.hourLabel}
              </span>
              <span className="my-1">
                <WeatherGlyph code={hr.code} />
              </span>
              <span className="font-mono-label text-xs font-medium text-[#1A1517]">
                {hr.temp}°
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

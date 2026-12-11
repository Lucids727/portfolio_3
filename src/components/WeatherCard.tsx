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
    return () => {
      active = false;
    };
  }, [onTempLoaded]);

  const w = weather;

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

      {/* Daylight SVG arc */}
      <div className="mt-5 rounded-2xl border border-[#E06C8E]/15 bg-[#FDEFF3]/55 px-4 py-3">
        <div className="font-mono-label flex items-center justify-between text-[11px] text-[#5C4F54]">
          <span>sunrise {w?.sunrise || "05:52"}</span>
          <span>sunset {w?.sunset || "17:38"}</span>
        </div>
        <svg viewBox="0 0 260 44" className="mt-1 h-9 w-full" aria-hidden="true">
          <path
            d="M 10 38 Q 130 -8 250 38"
            fill="none"
            stroke="rgba(224, 108, 142, 0.35)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <circle
            cx={w?.isDay ? 148 : 228}
            cy={w?.isDay ? 16 : 30}
            r="5"
            fill="#E06C8E"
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

import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";

export const revalidate = 600;

function describeWeatherCode(code: number): string {
  if (code === 0) return "clear sky";
  if (code <= 3) return "partly cloudy";
  if (code <= 48) return "misty";
  if (code <= 57) return "light drizzle";
  if (code <= 67) return "rain showers";
  if (code <= 82) return "passing rain";
  if (code >= 95) return "thunderstorm";
  return "humid & calm";
}

export async function GET() {
  const { lat, lng, timezone, city } = siteConfig.location;
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day` +
    `&hourly=temperature_2m,precipitation_probability,weather_code` +
    `&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset` +
    `&timezone=${encodeURIComponent(timezone)}&forecast_days=2`;

  try {
    const res = await fetch(url, { next: { revalidate: 600 } });
    if (!res.ok) throw new Error(`open-meteo ${res.status}`);
    const data = await res.json();

    const current = data.current ?? {};
    const daily = data.daily ?? {};
    const hourly = data.hourly ?? {};

    const nowMs = Date.now();
    const times: string[] = hourly.time ?? [];
    const temps: number[] = hourly.temperature_2m ?? [];
    const precips: number[] = hourly.precipitation_probability ?? [];
    const codes: number[] = hourly.weather_code ?? [];

    const nextHours = times
      .map((t, i) => ({
        time: t,
        hourLabel: t.slice(11, 16),
        temp: Math.round(temps[i] ?? current.temperature_2m ?? 30),
        precip: precips[i] ?? 0,
        code: codes[i] ?? 0,
      }))
      .filter((item) => new Date(item.time + "+07:00").getTime() >= nowMs - 3600_000)
      .slice(0, 8);

    return NextResponse.json({
      city,
      degraded: false,
      temp: Math.round(current.temperature_2m ?? 30),
      feelsLike: Math.round(current.apparent_temperature ?? 33),
      humidity: Math.round(current.relative_humidity_2m ?? 72),
      windKmh: Math.round(current.wind_speed_10m ?? 11),
      isDay: current.is_day === 1,
      condition: describeWeatherCode(current.weather_code ?? 2),
      high: Math.round(daily.temperature_2m_max?.[0] ?? 33),
      low: Math.round(daily.temperature_2m_min?.[0] ?? 25),
      sunrise: (daily.sunrise?.[0] as string | undefined)?.slice(11, 16) || "05:52",
      sunset: (daily.sunset?.[0] as string | undefined)?.slice(11, 16) || "17:38",
      hourly: nextHours,
    });
  } catch {
    return NextResponse.json({
      city,
      degraded: true,
      temp: 30,
      feelsLike: 33,
      humidity: 74,
      windKmh: 11,
      isDay: true,
      condition: "warm & partly cloudy",
      high: 33,
      low: 25,
      sunrise: "05:52",
      sunset: "17:38",
      hourly: [],
    });
  }
}

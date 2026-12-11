import { NextResponse } from "next/server";

export const revalidate = 86400;

export interface LyricLine {
  time: number;
  text: string;
}

function parseLrc(raw?: string | null): LyricLine[] {
  if (!raw) return [];
  const lines: LyricLine[] = [];
  for (const row of raw.split(/\r?\n/)) {
    const match = row.match(/^\[(\d{2}):(\d{2}(?:\.\d{1,3})?)\]\s*(.*)$/);
    if (!match) continue;
    const min = Number(match[1]);
    const sec = Number(match[2]);
    const text = match[3].trim();
    if (!text) continue;
    lines.push({ time: Number((min * 60 + sec).toFixed(2)), text });
  }
  return lines.sort((a, b) => a.time - b.time);
}

const FALLBACK_ROMAJI: LyricLine[] = [
  { time: 12.6, text: "kuraku semai no ga suki datta" },
  { time: 15.16, text: "fukaku kaburu fuudo no naka" },
  { time: 17.66, text: "mujou na sekai o uranda me wa" },
  { time: 20.2, text: "doushiyou mo naku ai o hoshiteta" },
  { time: 27.8, text: "ame ni nureru no ga suki datta" },
  { time: 30.28, text: "kumotta kao ga niau kara" },
  { time: 32.86, text: "arashi ni obieteru furi o shite" },
  { time: 35.36, text: "sora ga wareru no o matte itanda" },
];

const FALLBACK_JAPANESE: LyricLine[] = [
  { time: 12.6, text: "暗く狭いのが好きだった" },
  { time: 15.16, text: "深く被るフードの中" },
  { time: 17.66, text: "無情な世界を恨んだ目は" },
  { time: 20.2, text: "どうしようもなく愛を欲してた" },
  { time: 27.8, text: "雨に濡れるのが好きだった" },
  { time: 30.28, text: "曇った顔が似合うから" },
  { time: 32.86, text: "嵐に怯えてるフリをして" },
  { time: 35.36, text: "空が割れるのを待っていたんだ" },
];

export async function GET() {
  try {
    const res = await fetch(
      "https://lrclib.net/api/search?q=seisyun+complex+kessoku+band",
      {
        headers: { "User-Agent": "lucids-portfolio/1.0" },
        next: { revalidate: 86400 },
      }
    );
    if (!res.ok) throw new Error(`lrclib ${res.status}`);
    const items = (await res.json()) as {
      duration?: number;
      syncedLyrics?: string;
    }[];

    const jpEntry = items.find(
      (i) =>
        i.syncedLyrics &&
        /[\u3040-\u30ff\u4e00-\u9faf]/.test(i.syncedLyrics) &&
        (i.duration ?? 0) > 150
    );
    const romajiEntry = items.find(
      (i) =>
        i.syncedLyrics &&
        !/[\u3040-\u30ff\u4e00-\u9faf]/.test(i.syncedLyrics) &&
        (i.duration ?? 0) > 150
    );

    const japanese = parseLrc(jpEntry?.syncedLyrics);
    const romaji = parseLrc(romajiEntry?.syncedLyrics);

    return NextResponse.json({
      source: "lrclib",
      romaji: romaji.length > 0 ? romaji : FALLBACK_ROMAJI,
      japanese: japanese.length > 0 ? japanese : FALLBACK_JAPANESE,
    });
  } catch {
    return NextResponse.json({
      source: "fallback",
      romaji: FALLBACK_ROMAJI,
      japanese: FALLBACK_JAPANESE,
    });
  }
}

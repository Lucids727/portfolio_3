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

const FALLBACK_LINES: LyricLine[] = [
  { time: 14.83, text: "突然降る夕立 あぁ傘もないや嫌" },
  { time: 20.74, text: "空のご機嫌なんか知らない" },
  { time: 24.74, text: "季節の変わり目の服は 何着りゃいいんだろ" },
  { time: 30.61, text: "春と秋 どこいっちゃったんだよ" },
  { time: 34.86, text: "息も出来ない 情報の圧力" },
  { time: 39.68, text: "めまいの螺旋だ わたしはどこにいる" },
];

export async function GET() {
  try {
    // Direct lookup for synced 3:48 Guitar, Loneliness and Blue Planet
    const res = await fetch("https://lrclib.net/api/get/19108911", {
      headers: { "User-Agent": "lucids-portfolio/1.0" },
      next: { revalidate: 86400 },
    });
    if (res.ok) {
      const item = (await res.json()) as { syncedLyrics?: string };
      const parsed = parseLrc(item?.syncedLyrics);
      if (parsed.length > 0) {
        return NextResponse.json({ source: "lrclib", lines: parsed });
      }
    }

    const searchRes = await fetch(
      "https://lrclib.net/api/search?q=guitar+loneliness+and+blue+planet+kessoku+band",
      {
        headers: { "User-Agent": "lucids-portfolio/1.0" },
        next: { revalidate: 86400 },
      }
    );
    if (searchRes.ok) {
      const items = (await searchRes.json()) as {
        duration?: number;
        syncedLyrics?: string;
      }[];
      const match = items.find(
        (i) => i.syncedLyrics && (i.duration ?? 0) > 200
      );
      const parsed = parseLrc(match?.syncedLyrics);
      if (parsed.length > 0) {
        return NextResponse.json({ source: "lrclib", lines: parsed });
      }
    }
  } catch {
    // fall through
  }

  return NextResponse.json({
    source: "fallback",
    lines: FALLBACK_LINES,
  });
}

/**
 * Lightweight persistence layer backed by Upstash Redis REST API when configured,
 * with automatic in-memory fallback for local development or missing env vars.
 */

export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  drawing?: string;
  createdAt: number;
}

export interface VisitorSnapshot {
  hereNow: number;
  totalToday: number;
  countries: { code: string; name: string; count: number }[];
}

export interface StoredRecentTrack {
  title: string;
  artist: string;
  cover?: string;
  playedAtMs: number;
}

export interface StoredTopTrack {
  title: string;
  artist: string;
  cover?: string;
  plays: number;
}

const REDIS_URL = (
  process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
)?.replace(/\/$/, "");
const REDIS_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const HAS_REDIS = Boolean(REDIS_URL && REDIS_TOKEN);

export function hasRedisStorage(): boolean {
  return HAS_REDIS;
}

// In-memory fallback stores (persists within a warm Node process)
const globalStore = globalThis as unknown as {
  __lucids_guestbook?: GuestbookEntry[];
  __lucids_visitors?: Map<string, number>;
  __lucids_countries?: { date: string; counts: Map<string, number> };
  __lucids_ratelimit?: Map<string, number[]>;
  __lucids_ytm_v1?: {
    date: string;
    lastSig: string;
    lastAtMs: number;
    recent: StoredRecentTrack[];
    top: StoredTopTrack[];
  };
};

const DEFAULT_GUESTBOOK: GuestbookEntry[] = [
  {
    id: "seed-sakura-1",
    name: "lucids",
    message: "welcome to my little corner of the internet — leave a note or draw a sakura petal.",
    createdAt: Date.now() - 1000 * 60 * 60 * 6,
  },
  {
    id: "seed-sakura-2",
    name: "uit peer",
    message: "clean c++ & fpga setup. good luck with the 2027 hardware internship!",
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
  },
];

function getMemoryGuestbook(): GuestbookEntry[] {
  if (!globalStore.__lucids_guestbook) {
    globalStore.__lucids_guestbook = [...DEFAULT_GUESTBOOK];
  }
  return globalStore.__lucids_guestbook;
}

function getTodayKey(): string {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return fmt.format(now);
}

async function redisCommand<T = unknown>(args: (string | number)[]): Promise<T | null> {
  if (!HAS_REDIS || !REDIS_URL || !REDIS_TOKEN) return null;
  try {
    const res = await fetch(REDIS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${REDIS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: T; error?: string };
    if (data.error) return null;
    return data.result ?? null;
  } catch {
    return null;
  }
}

const COUNTRY_NAMES: Record<string, string> = {
  VN: "vietnam",
  US: "united states",
  JP: "japan",
  DE: "germany",
  SG: "singapore",
  KR: "south korea",
  GB: "united kingdom",
  AU: "australia",
  CA: "canada",
  FR: "france",
};

export function countryCodeToName(code: string): string {
  const upper = code.toUpperCase();
  return COUNTRY_NAMES[upper] || upper.toLowerCase();
}

export async function recordVisitor(sessionId: string, countryCode: string): Promise<VisitorSnapshot> {
  const now = Date.now();
  const cutoff = now - 90_000;
  const today = getTodayKey();
  const code = (countryCode || "VN").toUpperCase().slice(0, 2);

  if (HAS_REDIS) {
    const activeKey = "lucids:visitors:active";
    const dailyKey = `lucids:visitors:day:${today}`;
    const seenKey = `lucids:visitors:seen:${today}`;

    await redisCommand(["ZADD", activeKey, now, sessionId]);
    await redisCommand(["ZREMRANGEBYSCORE", activeKey, 0, cutoff]);
    const isNewToday = await redisCommand<number>(["SADD", seenKey, sessionId]);
    await redisCommand(["EXPIRE", seenKey, 60 * 60 * 36]);
    if (isNewToday === 1) {
      await redisCommand(["HINCRBY", dailyKey, code, 1]);
      await redisCommand(["EXPIRE", dailyKey, 60 * 60 * 36]);
    }
    return getVisitorSnapshot();
  }

  // In-memory fallback
  if (!globalStore.__lucids_visitors) globalStore.__lucids_visitors = new Map();
  const active = globalStore.__lucids_visitors;
  const isNewSession = !active.has(sessionId);
  active.set(sessionId, now);
  for (const [id, ts] of active.entries()) {
    if (ts < cutoff) active.delete(id);
  }

  if (!globalStore.__lucids_countries || globalStore.__lucids_countries.date !== today) {
    globalStore.__lucids_countries = { date: today, counts: new Map([["VN", 1]]) };
  }
  if (isNewSession) {
    const prev = globalStore.__lucids_countries.counts.get(code) ?? 0;
    globalStore.__lucids_countries.counts.set(code, prev + 1);
  }

  return getVisitorSnapshot();
}

export async function getVisitorSnapshot(): Promise<VisitorSnapshot> {
  const now = Date.now();
  const cutoff = now - 90_000;
  const today = getTodayKey();

  if (HAS_REDIS) {
    const activeKey = "lucids:visitors:active";
    const dailyKey = `lucids:visitors:day:${today}`;
    await redisCommand(["ZREMRANGEBYSCORE", activeKey, 0, cutoff]);
    const hereNow = (await redisCommand<number>(["ZCARD", activeKey])) ?? 1;
    const rawHash = (await redisCommand<string[]>(["HGETALL", dailyKey])) ?? [];
    const countries: { code: string; name: string; count: number }[] = [];
    for (let i = 0; i < rawHash.length; i += 2) {
      const code = rawHash[i];
      const count = Number(rawHash[i + 1] || 0);
      if (code && count > 0) {
        countries.push({ code, name: countryCodeToName(code), count });
      }
    }
    countries.sort((a, b) => b.count - a.count);
    const totalToday = countries.reduce((acc, c) => acc + c.count, 0) || hereNow;
    return {
      hereNow: Math.max(1, hereNow),
      totalToday: Math.max(1, totalToday),
      countries: countries.length > 0 ? countries : [{ code: "VN", name: "vietnam", count: 1 }],
    };
  }

  const active = globalStore.__lucids_visitors ?? new Map<string, number>();
  for (const [id, ts] of active.entries()) {
    if (ts < cutoff) active.delete(id);
  }
  if (!globalStore.__lucids_countries || globalStore.__lucids_countries.date !== today) {
    globalStore.__lucids_countries = { date: today, counts: new Map([["VN", 1]]) };
  }
  const countries = Array.from(globalStore.__lucids_countries.counts.entries())
    .map(([code, count]) => ({ code, name: countryCodeToName(code), count }))
    .sort((a, b) => b.count - a.count);
  const totalToday = countries.reduce((acc, c) => acc + c.count, 0);

  return {
    hereNow: Math.max(1, active.size),
    totalToday: Math.max(1, totalToday),
    countries,
  };
}

function parseStoredEntries(raw: unknown): GuestbookEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      try {
        return JSON.parse(String(item)) as GuestbookEntry;
      } catch {
        return null;
      }
    })
    .filter((x): x is GuestbookEntry => x !== null);
}

export async function listGuestbookEntries(): Promise<GuestbookEntry[]> {
  if (HAS_REDIS) {
    const raw = await redisCommand<string[]>(["LRANGE", "lucids:guestbook:entries", 0, 29]);
    if (Array.isArray(raw)) {
      const parsed = parseStoredEntries(raw);
      return parsed.length > 0 ? parsed : DEFAULT_GUESTBOOK;
    }
  }
  return [...getMemoryGuestbook()].slice(0, 30);
}

/** Returns up to 100 stored entries without seed fallback, for admin moderation. */
export async function listAllGuestbookEntries(): Promise<GuestbookEntry[]> {
  if (HAS_REDIS) {
    const raw = await redisCommand<string[]>(["LRANGE", "lucids:guestbook:entries", 0, 99]);
    return parseStoredEntries(raw);
  }
  return [...getMemoryGuestbook()].slice(0, 100);
}

export async function addGuestbookEntry(entry: GuestbookEntry): Promise<void> {
  if (HAS_REDIS) {
    await redisCommand(["LPUSH", "lucids:guestbook:entries", JSON.stringify(entry)]);
    await redisCommand(["LTRIM", "lucids:guestbook:entries", 0, 99]);
    return;
  }
  const list = getMemoryGuestbook();
  list.unshift(entry);
  if (list.length > 100) list.length = 100;
}

export async function deleteGuestbookEntry(id: string): Promise<boolean> {
  if (HAS_REDIS) {
    const raw = await redisCommand<string[]>(["LRANGE", "lucids:guestbook:entries", 0, 99]);
    if (!Array.isArray(raw)) return false;
    const target = raw.find((item) => {
      try {
        return (JSON.parse(item) as GuestbookEntry).id === id;
      } catch {
        return false;
      }
    });
    if (!target) return false;
    const removed = await redisCommand<number>(["LREM", "lucids:guestbook:entries", 1, target]);
    return (removed ?? 0) > 0;
  }
  const list = getMemoryGuestbook();
  const idx = list.findIndex((e) => e.id === id);
  if (idx === -1) return false;
  list.splice(idx, 1);
  return true;
}

export async function checkRateLimit(ip: string, limit = 3, windowMs = 10 * 60_000): Promise<boolean> {
  const safeIp = ip || "unknown";
  if (HAS_REDIS) {
    const key = `lucids:rl:gb:${safeIp}`;
    const count = await redisCommand<number>(["INCR", key]);
    if (count === 1) {
      await redisCommand(["PEXPIRE", key, windowMs]);
    }
    return (count ?? 1) <= limit;
  }

  if (!globalStore.__lucids_ratelimit) globalStore.__lucids_ratelimit = new Map();
  const now = Date.now();
  const timestamps = (globalStore.__lucids_ratelimit.get(safeIp) ?? []).filter(
    (t) => now - t < windowMs
  );
  if (timestamps.length >= limit) {
    globalStore.__lucids_ratelimit.set(safeIp, timestamps);
    return false;
  }
  timestamps.push(now);
  globalStore.__lucids_ratelimit.set(safeIp, timestamps);
  return true;
}

export interface YtmCompactState {
  date: string;
  lastSig: string;
  lastAtMs: number;
  recent: StoredRecentTrack[];
  top: StoredTopTrack[];
}

const YTM_KEY = "lucids:ytm:v1";

function normalizeYtmState(state: YtmCompactState | null, today: string): YtmCompactState {
  if (!state) {
    return { date: today, lastSig: "", lastAtMs: 0, recent: [], top: [] };
  }
  if (state.date !== today) {
    // Midnight UTC+7 rollover: clear today's Top 3 counts in place, keep recent list
    return {
      date: today,
      lastSig: state.lastSig || "",
      lastAtMs: state.lastAtMs || 0,
      recent: Array.isArray(state.recent) ? state.recent.slice(0, 5) : [],
      top: [],
    };
  }
  return {
    date: today,
    lastSig: state.lastSig || "",
    lastAtMs: state.lastAtMs || 0,
    recent: Array.isArray(state.recent) ? state.recent.slice(0, 5) : [],
    top: Array.isArray(state.top) ? state.top.slice(0, 12) : [],
  };
}

export async function getYtmState(): Promise<{
  recent: StoredRecentTrack[];
  topToday: StoredTopTrack[];
}> {
  const today = getTodayKey();
  let state: YtmCompactState | null = null;

  if (HAS_REDIS) {
    const raw = await redisCommand<string>(["GET", YTM_KEY]);
    if (raw) {
      try {
        state = JSON.parse(raw) as YtmCompactState;
      } catch {
        state = null;
      }
    }
  } else {
    state = globalStore.__lucids_ytm_v1 ?? null;
  }

  const normalized = normalizeYtmState(state, today);
  return {
    recent: normalized.recent,
    topToday: [...normalized.top].sort((a, b) => b.plays - a.plays).slice(0, 3),
  };
}

export async function recordYtmTrack(track: {
  title: string;
  artist: string;
  cover?: string;
}): Promise<{
  recent: StoredRecentTrack[];
  topToday: StoredTopTrack[];
  changed: boolean;
}> {
  const title = track.title.trim().slice(0, 100);
  const artist = track.artist.trim().slice(0, 100) || "unknown";
  if (!title) return { ...(await getYtmState()), changed: false };

  const today = getTodayKey();
  const sig = `${title.toLowerCase()}::${artist.toLowerCase()}`;
  const now = Date.now();

  let rawState: YtmCompactState | null = null;
  if (HAS_REDIS) {
    const raw = await redisCommand<string>(["GET", YTM_KEY]);
    if (raw) {
      try {
        rawState = JSON.parse(raw) as YtmCompactState;
      } catch {
        rawState = null;
      }
    }
  } else {
    rawState = globalStore.__lucids_ytm_v1 ?? null;
  }

  const state = normalizeYtmState(rawState, today);

  // Deduplicate if the same track is currently active (prevents double-counting across tabs/incognito)
  if (state.lastSig === sig && rawState?.date === today) {
    return {
      recent: state.recent,
      topToday: [...state.top].sort((a, b) => b.plays - a.plays).slice(0, 3),
      changed: false,
    };
  }

  const cleanCover =
    track.cover && track.cover.length <= 240 ? track.cover : undefined;

  const nextRecent: StoredRecentTrack[] = [
    { title, artist, cover: cleanCover, playedAtMs: now },
    ...state.recent.filter(
      (t) => `${t.title.toLowerCase()}::${t.artist.toLowerCase()}` !== sig
    ),
  ].slice(0, 5);

  const topMap = new Map<string, StoredTopTrack>();
  for (const item of state.top) {
    topMap.set(`${item.title.toLowerCase()}::${item.artist.toLowerCase()}`, item);
  }
  const prevTop = topMap.get(sig);
  topMap.set(sig, {
    title,
    artist,
    cover: cleanCover || prevTop?.cover,
    plays: (prevTop?.plays ?? 0) + 1,
  });

  // Cap stored daily top candidates at 12 (~1.2 KB total JSON payload)
  const nextTop = Array.from(topMap.values())
    .sort((a, b) => b.plays - a.plays)
    .slice(0, 12);

  const updated: YtmCompactState = {
    date: today,
    lastSig: sig,
    lastAtMs: now,
    recent: nextRecent,
    top: nextTop,
  };

  if (HAS_REDIS) {
    await redisCommand(["SET", YTM_KEY, JSON.stringify(updated)]);
  } else {
    globalStore.__lucids_ytm_v1 = updated;
  }

  return {
    recent: nextRecent,
    topToday: nextTop.slice(0, 3),
    changed: true,
  };
}

const BLOCKED_TERMS = [
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "bastard",
  "cunt",
  "nigger",
  "faggot",
  "retard",
  "slut",
  "whore",
  "kys",
  "kill yourself",
  "porn",
  "viagra",
  "casino",
  "cryptoairdrop",
];

export function checkMessageClean(text: string): { ok: true } | { ok: false; reason: string } {
  const normalized = text.toLowerCase().trim();
  if (!normalized) return { ok: true };

  // Block URLs / spam links
  if (/(https?:\/\/|www\.|\.(ru|tk|xyz|top|click)\b)/i.test(normalized)) {
    return { ok: false, reason: "links are not allowed in the guestbook." };
  }

  // Block excessive character repetition (e.g., "aaaaaaaaaa")
  if (/(.)\1{9,}/.test(normalized)) {
    return { ok: false, reason: "please avoid repeated spam characters." };
  }

  // Word/substring check for blocked terms
  const stripped = normalized.replace(/[^a-z0-9\s]/g, "");
  for (const term of BLOCKED_TERMS) {
    if (stripped.includes(term)) {
      return { ok: false, reason: "message contains blocked language." };
    }
  }

  return { ok: true };
}

const NON_SONG_TITLE_PATTERN =
  /^(browsing\b|searching\b|viewing\b|exploring\b|watching\b|home$|library$|explore$|youtube music$|idling$|paused$)/i;

const NON_SONG_ARTIST_PATTERN = /^(youtube music|unknown|browsing)$/i;

/**
 * Filters out PreMiD browsing/UI statuses (e.g. "Browsing Home" / "youtube music")
 * so only actual music tracks enter live or recently-played lists.
 */
export function isValidMusicTrack(title?: string | null, artist?: string | null): boolean {
  const cleanTitle = (title ?? "").trim();
  const cleanArtist = (artist ?? "").trim();

  if (!cleanTitle || cleanTitle.length < 2) return false;
  if (NON_SONG_TITLE_PATTERN.test(cleanTitle)) return false;
  if (cleanArtist && NON_SONG_ARTIST_PATTERN.test(cleanArtist)) return false;

  return true;
}

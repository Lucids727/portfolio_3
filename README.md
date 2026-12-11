# lucids. — Personal Portfolio

A personal portfolio website built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, and `cobe`, styled in a washi-white & sakura-pink Japanese palette.

## Features

- **Hold-to-enter intro gate** with sound preference toggle (no audio autoplay prior to gesture).
- **Hero** with live Ho Chi Minh City local clock (`Asia/Ho_Chi_Minh`), Discord status badge, bio, contact/social pills, and an inline + floating music player (`guitar, loneliness and blue planet` · `kessoku band`) with synced particle lyrics view.
- **Now (`what's happening, live`)**:
  - Draggable 3D WebGL globe (`cobe`) with scroll-linked zoom and Ho Chi Minh City pin.
  - Live visitors (`here now` + `today` country breakdown).
  - Live Ho Chi Minh City weather via Open-Meteo (with sunrise/sunset daylight arc & hourly strip).
  - Live Discord presence via Lanyard WebSocket + REST fallback.
  - GitHub contribution heatmap & stats (`Lucids727`).
- **Work & Case Studies**: Numbered cards with animated count-up KPIs, custom mini UI mockups, and dedicated `/work/[slug]` editorial pages.
- **Stack**: Infinite tech marquee + categorized row list.
- **Guestbook**: Words or HTML5 drawing canvas (`280x140`), IP rate limiting (3 posts / 10 min), profanity & spam filtering, and admin `DELETE` endpoint.

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and adjust values as needed:
   ```bash
   cp .env.example .env.local
   ```
3. Run development server:
   ```bash
   npm run dev
   ```
4. Build & lint:
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   ```

---

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical URL used for metadata, OG images, and `sitemap.xml`. |
| `NEXT_PUBLIC_DISCORD_USER_ID` | Yes | Discord User ID subscribed via Lanyard (`1137968307350278174`). |
| `NEXT_PUBLIC_GITHUB_USERNAME` | Yes | GitHub handle for contribution heatmap (`Lucids727`). |
| `GITHUB_TOKEN` | No | Optional PAT (`read:user`) for direct GitHub GraphQL contributions. Falls back to public contributions endpoint. |
| `UPSTASH_REDIS_REST_URL` | No | Optional Upstash Redis REST URL for persistent visitors & guestbook across serverless restarts. Falls back to in-memory store. |
| `UPSTASH_REDIS_REST_TOKEN` | No | Optional Upstash Redis REST token. |
| `GUESTBOOK_ADMIN_SECRET` | Recommended | Bearer token required to moderate/delete entries via `DELETE /api/guestbook?id=<id>`. |
| `LISTENBRAINZ_USERNAME` | No | Optional ListenBrainz username (free, no key) for live YouTube Music scrobbling via Web Scrobbler / Pano Scrobbler. |
| `LASTFM_USERNAME` / `LASTFM_API_KEY` | No | Alternative to ListenBrainz for live YouTube Music scrobbling. |

---

## Editing Content

All personal information, links, bio, music metadata, work cards, case studies, and stack items live in a single file:

- [`src/config/site.ts`](src/config/site.ts)

Look for `// TODO:` comments in `src/config/site.ts` to swap placeholders (such as your public email address, Discord handle, or exact TikTok stats).

Media files live in `public/media/`:
- `public/media/avatar.png`
- `public/media/music.mp3`
- `public/media/track-cover.svg`

> **Tip:** To re-enable the GitHub contributions heatmap card in `#now`, set `widgets.showGithubContributions: true` in `src/config/site.ts`.

---

## Guestbook Moderation

To remove an unwanted guestbook entry on production:

```bash
curl -X DELETE "https://your-domain.vercel.app/api/guestbook?id=ENTRY_ID" \
  -H "Authorization: Bearer YOUR_GUESTBOOK_ADMIN_SECRET"
```

# Hidden Gems

Discover underground artists on Spotify before everyone else does.

Pick an artist you love, set an audience-size band (say 20K–50K), and get
five lesser-known artists from the same scene — each with an honest match
signal, a plain-language explanation, and a direct link to Spotify.

## Deploy to Vercel

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com), import the repo (Next.js is
   auto-detected — no build config needed).
3. Add the environment variables in **Project → Settings → Environment
   Variables** (Production + Preview):
   - `SPOTIFY_CLIENT_ID`
   - `SPOTIFY_CLIENT_SECRET`
   - `LASTFM_API_KEY` (optional — upgrades the discovery bridge)
4. Deploy. The first cold start without variables renders a friendly
   setup notice instead of crashing.

> **Spotify dashboard**: for production you don't need a redirect URI
> (the app uses the Client Credentials flow, no user login). If the
> dashboard requires one, use your deployed `https://your-app.vercel.app`.

> **Rate limits**: development-mode Spotify apps carry a hard daily
> request quota. A dig costs ~12 Spotify calls (plus cached repeats), but
> heavy testing in one day can exhaust it — the app shows a countdown
> when that happens. The Last.fm/Deezer bridges have their own generous
> fair-use limits.

## Local setup

```bash
npm install
cp .env.example .env.local
```

Then create an app at [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
and fill in:

```
SPOTIFY_CLIENT_ID=...
SPOTIFY_CLIENT_SECRET=...
```

> **Redirect URI?** This app uses the Client Credentials flow (no user
> login), so no redirect URI is exercised. If the dashboard asks for one,
> enter `http://127.0.0.1:3000` — Spotify rejects `localhost` and requires
> HTTPS except for explicit loopback IPs.

Secrets are read **server-side only** (API routes); nothing touches the client bundle.

```bash
npm run dev        # http://localhost:3000
```

## What it does

1. **Search** — debounced, cancellable artist search via `GET /api/search`
   (proxies the Spotify Web API; results cached 10 minutes server-side).
2. **Range** — presets (1K–10K, 10K–50K, 50K–100K, 100K–500K) plus a custom
   log-scale dual slider.
3. **Discover** — `POST /api/discover` runs the pipeline:
   crawl the bridge's scene graph downward → filter by audience band →
   shortlist → cross-match to Spotify → score similarity → rank → top 5.

### How similarity is computed (honestly)

Spotify removed the Related Artists/Recommendations endpoints (Nov 2024)
**and** the `genres`/`popularity`/`followers` fields from artist objects
for new apps, so similarity and audience size come from a **bridge**:

- **Deezer (default, keyless):** the related-artist graph supplies
  candidates; fan counts supply the size band; recent-album genres feed
  the score and explanations. Score = graph membership + fan-count
  cohesion + genre overlap, capped below 100 (no fabricated certainty).
- **Last.fm (optional, `LASTFM_API_KEY`):** upgrades candidates to
  Last.fm's similarity graph (real match percentages), community genre
  tags, and listener counts.

Bridge names are cross-matched back to Spotify catalog entries
conservatively (exact normalized names only) so artwork and links are
always the right artist. See `src/lib/bridge/`.

The UI labels the size unit honestly ("fans" on Deezer, "listeners" on
Last.fm) — these are not Spotify monthly listeners; no API provides
those to new apps.

### Where listener counts come from

The Spotify Web API has never exposed monthly listeners, and no longer
exposes any audience field to new apps at all. The audience band runs on
the active bridge's own cumulative metric. The seam is
`src/lib/bridge/provider.ts`. No scraping, anywhere — only official
public APIs.

### Local visual QA (optional)

With no credentials you can still exercise the full UI against fixture
artists (labeled as such in `src/lib/fixtures.ts`):

```bash
HG_FIXTURES=1 npm run dev
```

Never enabled by default; production paths use only real Spotify data.

## Languages

English and Brazilian Portuguese, fully supported:

- Initial locale: `hg_locale` cookie → `Accept-Language` header → English.
- The masthead dropdown switches instantly (explanations are composed
  client-side from structured signals, so a switch re-renders the whole
  bill) and persists for a year.
- pt-BR is regionalized, not literal: garimpo metaphors, palcos/casas de
  show, `47,2 mil` number formatting, and localized metadata.

## Scripts

```bash
npm run dev         # develop
npm run build       # production build
npm start           # serve the production build
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
npm test            # vitest (ranking, similarity, formatting, error mapping)
```

## Architecture

```
src/
  app/
    page.tsx               # surface (server component shell)
    api/search/route.ts    # GET  artist search proxy (Spotify)
    api/discover/route.ts  # POST discovery pipeline (Spotify + bridge)
  components/              # presentation only
  lib/
    bridge/                # scene graph, tags, audience size
                           #   lastfm.ts (optional, keyed)
                           #   deezer.ts (default, keyless)
                           #   provider.ts / crossmatch.ts
    spotify/               # identity: search, artists, links (server-only)
    discovery/             # pipeline, similarity signals, ranking (pure, tested)
    api/problems.ts        # typed problem codes (never raw errors)
    format.ts              # 47.2K / 1.2M formatting
```

Ranking is a tiered comparator in `src/lib/discovery/rank.ts`:
similarity first, range fit on exact ties, data completeness next,
stable id last — weights can't trade a big similarity gap for range fit.

## Design

The visual world ("Second Pressing") is recorded in `DESIGN.md`; product
context in `PRODUCT.md`. Dark, print-inspired, one fluorescent accent
reserved for discovery signals. `prefers-reduced-motion` is respected
throughout.

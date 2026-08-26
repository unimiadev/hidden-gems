# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router, TypeScript, Tailwind CSS). Chosen by user from offered options (Next.js / SvelteKit / Vite+React+Hono); deploy target: standard Node host, no special constraints.

## Users

Music listeners who already love specific artists and want to find smaller, lesser-known artists they might also love. They arrive curious, act on a phone (primary) or desktop, and expect results within seconds. Secondary context: sharing discovered artists with friends.

## Product Purpose

A discovery tool that answers: "I love this artist. Who are the smaller artists I might love too?" The user selects a seed artist on Spotify, defines an underground threshold as a monthly-listener range (e.g. 20k–50k), and receives exactly 5 ranked underground-artist recommendations with similarity signals, explanations, and Spotify links.

Success means: a user goes from idea to genuinely interesting new artists in under a minute, and trusts the results enough to open Spotify.

## Positioning

Listener-range-filtered similarity discovery. Neighboring products (Spotify's own related-artists radio, charts sites) show popularity or similarity alone; this product intersects both — similarity to a seed artist constrained to a chosen underground band — and explains every pick.

## Operating Context

- Uses the official Spotify Web API (Client Credentials flow server-side).
- Requires the user to have (or add) `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` in `.env`.
- Monthly-listener counts come from Spotify's public artist pages/API surface through the server-side service layer; if that source changes, the data-acquisition layer is replaceable without touching ranking or UI.

## Capabilities and Constraints

- Artist search against real Spotify data; debounced, cancellable, keyboard accessible.
- Listener-range presets (1K–10K, 10K–50K, 50K–100K, 100K–500K) plus custom min/max input.
- Discovery pipeline: candidates → validation → range filter → similarity scoring → ranking → top 5. Ranking logic isolated and testable, independent of UI.
- Exactly 5 primary recommendations, each with artwork, name, monthly listeners, genres, transparent match signal (honest terminology when a precise percentage cannot be computed), short explanation, Spotify link.
- No scraping. No fake/hardcoded artist data in production paths. Secrets never reach client code.
- Empty states: no search results; no artists in range (with CTA to widen); API failure/rate limit (friendly copy, retry).
- Explicitly undecided: user accounts, saving/favoriting, share links.

## Brand Commitments

- Working product name: **Hidden Gems** (from brief's SEO example; may be refined later).
- Voice: knowledgeable friend at a record shop — confident, warm, never corporate, never hype.
- Visual identity constraints from brief: dark-mode-first, music-oriented, premium-minimal, own identity (not Spotify clone, not SaaS dashboard), large artwork, strong typography, restrained motion.

## Evidence on Hand

None yet. All artist data must come live from the Spotify Web API once credentials are configured; nothing may be fabricated to look like real catalog data.

## Product Principles

1. Discovery over browsing — every screen moves the user toward new artists they'd love.
2. Honest signals — never fabricate precision; explain every recommendation in human terms.
3. One-hand simplicity — the whole flow is search → range → one button.
4. Respect the underground — small artists are presented as headline material, not filtered-out noise.

## Accessibility & Inclusion

Mobile-first responsive (360–412px primary), semantic HTML, accessible combobox search, visible focus states, touch targets ≥44px, prefers-reduced-motion respected, contrast-safe dark theme, information never conveyed by color alone.

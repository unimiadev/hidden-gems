---
name: Hidden Gems — "Second Pressing"
description: After-hours fanzine printed on black paper stock — warm riso ink body copy, one fluorescent pink reserved exclusively for discovery signals, results composed as one continuous printed bill sheet.
colors:
  ground: "#131017"
  panel: "#1b1622"
  raised: "#241d2e"
  line: "#352b44"
  ink: "#f4efe6"
  mute: "#ab9fbd"
  faint: "#6f6382"
  fluoro: "#ff48b0"
  fluoro-deep: "#d63387"
typography:
  display:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 6.4vw, 3.25rem)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  data:
    fontFamily: "Chivo Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "-0.01em"
  label:
    fontFamily: "Chivo Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    letterSpacing: "0.08em"
rounded:
  sm: "2px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "3.5": "14px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "7": "28px"
  "8": "32px"
  "10": "40px"
  "14": "56px"
  "16": "64px"
components:
  button-primary:
    backgroundColor: "{colors.fluoro}"
    textColor: "{colors.ground}"
    typography: "Bricolage Grotesque 800, 16–18px, tracking -0.025em"
    rounded: "{rounded.xl}"
    padding: "16px 0"
    width: "100%"
  button-primary-hover:
    backgroundColor: "{colors.fluoro-deep}"
    textColor: "{colors.ink}"
  button-primary-disabled:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.faint}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    typography: "Bricolage Grotesque 700, 12px, uppercase, tracking 0.05em"
    rounded: "{rounded.lg}"
    padding: "8px 14px"
    minHeight: "44px"
  button-ink-hover:
    backgroundColor: "{colors.fluoro}"
  button-ghost:
    backgroundColor: "transparent"
    borderColor: "{colors.line}"
    textColor: "{colors.mute or colors.ink}"
    typography: "Bricolage Grotesque 700, 14px"
    rounded: "{rounded.lg}"
    padding: "10px 16px"
    minHeight: "44px"
  button-ghost-hover:
    borderColor: "{colors.fluoro}"
  chip-preset:
    backgroundColor: "{colors.panel}"
    borderColor: "{colors.line}"
    textColor: "{colors.mute}"
    typography: "Chivo Mono 400, 12px, uppercase, tracking wider"
    rounded: "{rounded.sm}"
    padding: "8px 14px"
    height: "44px"
  chip-preset-active:
    backgroundColor: "{colors.fluoro}"
    textColor: "{colors.ground}"
    borderColor: "{colors.fluoro}"
  bill-sheet:
    backgroundColor: "{colors.panel}"
    borderColor: "{colors.line}"
    rounded: "{rounded.lg}"
    shadow: "0 24px 48px -28px rgb(0 0 0 / 0.95)"
    texture: "own grain layer, opacity 0.14 soft-light"
  bill-entry:
    backgroundColor: "transparent — the sheet is the frame"
    separator: "1px {colors.line} rule above every entry except the first"
    padding: "20px vertical, 16–24px right"
  input-search:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    height: "52px"
    padding: "14px 16px"
  field-note:
    backgroundColor: "none — plain ink on the sheet"
    textColor: "rgb(244 239 230 / 0.9)"
    typography: "Chivo Mono 400, 13px, relaxed leading"
---

# Design System: Hidden Gems — "Second Pressing"

## Overview

**Creative North Star: "Second Pressing"** — an after-hours fanzine printed on black paper stock. The screen is a sheet of near-black, violet-tinted paper (direction seed key `077de879`); text is warm off-white riso ink; and exactly one fluorescent pink exists on the press, reserved for the moment of discovery. Everything else is print chrome: folio numerals cropped at the trim edge, a dashed tether rail, halftone stipple, paper grain.

The world refuses the generic dark music-app tile grid — and it refuses it **compositionally**, not just cosmetically: the five recommendations are not five cards but **one continuous printed bill sheet** (`bill-sheet` — panel stock laid on the ground with its own grain layer), separated by hairline rules like a concert poster's lineup. Depth comes from tonal layering (ground → panel → raised), data is typeset like measurements in a printed margin, and the interface speaks zine: a masthead wordmark, a "Five for people who love…" headline lockup, a colophon footnote. Motion is analog — pressed-travel buttons, damped needles, and a narrated loading run that is full theater on the first dig and a slim stinger thereafter.

**Key Characteristics:**

- Near-black violet stock with a fixed page-grain overlay (opacity 0.1); the bill sheet carries **its own heavier grain layer** (opacity 0.14) so it reads as a printed object laid on the ground.
- One fluorescent accent (`fluoro`) with a strict usage inventory — discovery signals only, including the **misregistration ghost** on folio numerals (`.misregistered`).
- Two typographic voices: Bricolage Grotesque talks, Chivo Mono measures.
- Print artifacts as UI: oversized folio numerals (`01`–`05`) cropped by the sheet's trim edge, one continuous dashed tether rail behind all entries, hairline rules between entries, halftone match meters, a colophon footnote.
- Pressed-travel physicality (`.press` sinks 1.5px), damped instrument motion (`.needle`); loading is full narrated theater on first dig, compact stinger strip on re-runs.
- A run control that **never dead-ends**: the mobile pinned bar and the desktop rail CTA persist after results, their label carrying the band they will run ("Press again · 10K → 50K").
- Honest-data voice: counts formatted compact with the metric named by the active bridge, match tiers by name, attribution disclaimed in the colophon.

## Colors

The palette is a five-step paper ladder, a three-step ink ladder, and one fluorescent ink with its darker press state. Cool violet-tinted darks below, warm off-white above; the fluoro pink is the only saturated hue on the sheet.

### Primary

- **Fluoro Pink** (`#ff48b0`): The discovery signal. Reserved exclusively for: the primary CTA stamps ("Find hidden gems", widen/suggest buttons), the seed name inside the bill headline lockup, match meters and match labels, the `.misregistered` print-offset ghost behind folio numerals, the active preset chip and slider fill band, the fluoro core inside slider thumbs, the seed-chip border, the range readout arrow (`→`), the loading needle sweeps / completed-step checks, and the avatar fallback monogram tile. It also appears as a *hover destination* on ghost buttons and the ink button (`hover:border-fluoro`, `hover:bg-fluoro`) — pointing at, but never becoming, chrome.
- **Fluoro Deep** (`#d63387`): The press state of fluoro surfaces — hover background of CTA and widen/suggest buttons, always paired with `hover:text-ink` to keep contrast.

### Neutral

- **Ground** (`#131017`): The paper stock itself. Page background, slider-thumb disc fill, text on fluoro/ink surfaces, the mobile pinned bar tint (`bg-ground/95`). Also the `themeColor` and `color-scheme: dark` anchor.
- **Panel** (`#1b1622`): First tonal step up — the **bill sheet stock**, search field, listbox, preset chips, loading theater/stinger strips, and empty/error state panels. Entries on the sheet do *not* re-panel; they sit directly on the stock.
- **Raised** (`#241d2e`): Second step — nested instrument surfaces (match-meter tracks, slider track, progress-strip tracks), ghost-bill bars, hover fills on list rows, and the disabled CTA background.
- **Line** (`#352b44`): Every border and rule — the sheet outline, **hairline entry separators** (`border-t`), the dashed tether rail, input strokes, the header-lockup rules, ghost sleeves, the footer divider, spinner tracks.
- **Ink** (`#f4efe6`): Warm off-white riso ink. Headlines, the bill lockup, folio numerals, entry titles and counts, field notes, the readout, focus outlines, text selection background, and the "Listen on Spotify" button fill.
- **Mute** (`#ab9fbd`): Secondary ink — body copy, mono labels, genre lines, unit labels, the tethered-via line, colophon, ghost-button text.
- **Faint** (`#6f6382`): Third-pass ink — disabled CTA text, pending loading-step markers, ghost-bill numerals. Never used below `text-xs`-adjacent decorative roles.

### Named Rules

**The Fluoro Discipline Rule.** Fluorescent pink marks discovery signals and nothing else. The complete inventory: CTA stamps, the seed name in the bill lockup, match meters/labels, the misregistration ghost on folios, active range chip + slider fill + thumb cores, seed-chip border, readout arrow, loading needle sweeps/spinner/checks, avatar fallback tile — plus hover destinations that lead to those signals. Never body text, never default borders, never decorative chrome, never more than one fluoro surface per viewport region.

**The Three-Ink Rule.** Text hierarchy is ink → mute → faint, in that order only. Ink persuades, mute informs, faint whispers. No other text colors exist; emphasis inside mute copy is weight, not a new color.

## Typography

**Display Font:** Bricolage Grotesque (via `--font-bricolage`, fallback `ui-sans-serif, system-ui, sans-serif`) — loaded in `layout.tsx` as the body default (`font-display`).
**Data Font:** Chivo Mono (via `--font-chivo-mono`, fallback `ui-monospace, monospace`).

**Character:** A grotesque with print-advertising swagger carries the voice; a workmanlike mono does the measuring. The pairing reads as a fanzine set by someone who also services analog equipment — confident headlines, typewritten margins.

### Hierarchy

- **Hero display** (800, `clamp(2rem, 6.4vw, 3.25rem)`, line-height 1.04, tracking-tight): One per page — "Discover artists before everyone else does."
- **Bill lockup** (800, `clamp(1.6rem, 5.4vw, 2.5rem)` ≈ 26–40px, UPPERCASE, line-height 1.02, tracking-tight): "FIVE FOR PEOPLE WHO LOVE THE NORTHERN LOOM" — the seed name set in fluoro mid-sentence. This replaces the old 20px "Tonight's bill" list header; the bill heading survives only as the lockup's mono sub-line.
- **Wordmark** (800, 24px, tracking-tight): The masthead "Hidden Gems*" — its asterisk is a live footnote marker.
- **Title** (800, 18px, tracking-tight, truncated): Entry artist names.
- **Sub-title** (700, 16px, tracking-tight): Section headings ("How underground?"), loading-theater title; state titles at 18px/700.
- **Body** (400, 15px, line-height 1.625, mute): Intro copy; state bodies at 14px. Persuasive prose is always Bricolage, never mono.
- **Data / readout** (Chivo Mono, 18px tracking-tight for the range readout; 14px tracking-tight for entry counts): Every number on the page.
- **Field note** (Chivo Mono, 13px, relaxed leading, `ink/90`, plain on the sheet): Recommendation explanations — the typewritten margin note, no longer boxed.
- **Label** (Chivo Mono, 11–12px, uppercase, letter-spacing 0.16–0.18em, mute or fluoro): Kickers ("WHO DO YOU WANT TO DISCOVER AROUND?"), genres, unit labels, the lockup sub-line ("TONIGHT'S BILL · LAST.FM SIMILARITY"), the masthead tagline.
- **Folio numeral** (Bricolage 800, 60px mobile / 72px desktop (`text-6xl` / `sm:text-7xl`), line-height 0.85, tracking-tight, **ink**): `01`–`05`, zero-padded, cropped slightly by the sheet's left trim edge, carrying the `.misregistered` fluoro ghost. Rank meaning is duplicated in `sr-only` text.

### Named Rules

**The Two Voices Rule.** Bricolage Grotesque talks; Chivo Mono measures. Any number, count, unit, label, or status line is mono; any persuasive sentence is display. If a string contains a listener count, a percentage, or a stage marker, it's mono — no exceptions.

**The Honest Figure Rule.** Audience counts are formatted compact and locale-aware through `formatCompact` (`39.8K`, `21.4K`, `1.2M`) followed by the metric name in mute caps supplied by the active bridge ("LISTENERS", "FANS") — raw API numbers never reach the UI. Match quality uses named tiers ("Strong match", "Very similar", "Similar", "Discovery match") plus a derived `N% scene match` — never a fabricated precision percentage. The colophon asterisk resolves to the disclaimer: identity/artwork from Spotify, scene graph and listeners from the bridge — *"treat them as room size, not gospel."*

## Layout

Mobile-first single column. The page is a centered sheet area: `max-w-6xl`, horizontal padding 20px (`px-5`) stepping to 32px at `sm`, bottom padding 96px (`pb-24`) on mobile to clear the pinned run-control bar, relaxing to 64px (`lg:pb-16`) on desktop.

- **Masthead**: full-width flex row, 28px top padding. Wordmark left ("Hidden Gems\*" — the asterisk is a live footnote marker); right side holds the mono tagline ("AN UNDERGROUND WIRE SERVICE", hidden below `sm`) and the **language picker** (mono uppercase select, 44px target).
- **Mobile (default)**: one column — hero, controls, results stacked. The **run control is a permanently pinned bar**: `fixed bottom-0`, full-width, `border-t border-line`, `bg-ground/95` + `backdrop-blur`, 12px padding, `lg:hidden`. While digging it collapses to a slim progress strip (mini needle sweep + "Digging…"); otherwise it shows the CTA. It never disappears — after results the label becomes "Press again · {min} → {max}". Results scroll with `scroll-mt-28` (112px > bar height) so arrivals are never hidden beneath it.
- **Desktop (`lg`, 1024px)**: two-column grid `minmax(340px, 420px) 1fr`, gap 40px widening to 56px. Left rail (hero + search + range + CTA) is `sticky top-8 self-start`; right column is the results stage with `scroll-mt-28` and `min-h-[12rem]` so early states never collapse the fold. The CTA lives in the rail (`hidden lg:block`) and likewise persists after results with the band-carrying label.
- **Vertical rhythm**: 32px hero→controls, 24px (`space-y-6`) between control sections, 28px controls→CTA, 20px between the lockup header and the sheet, 64px above the colophon. The colophon is a full-width `border-t border-line` footnote strip.
- **Results arrival** scrolls the results column into view (`block: start`), falling back to `"auto"` under reduced motion.

## Elevation & Depth

Depth is primarily **tonal**: the paper stock steps up ground → panel, and the bill sheet is the single big panel on the page. Shadows exist but are strictly *lift cues* for surfaces that float above the sheet — soft, large-blur, heavily negative-spread black; never colored, never directional glows. The disabled CTA drops its shadow entirely (`shadow-none`) — flat means inert. Entries on the sheet carry **no shadow of their own**; only the sheet lifts.

### Shadow Vocabulary

- **Sheet lift** (`0 24px 48px -28px rgb(0 0 0 / 0.95)`): the bill sheet — the one large floating object.
- **Lifted input** (`0 10px 24px -16px rgb(0 0 0 / 0.9)`): the search strip.
- **Overlay** (`0 18px 38px -12px rgb(0 0 0 / 0.85)`): listbox, dropdown panels.
- **CTA stamp** (`0 14px 30px -14px rgb(0 0 0 / 0.85)`): primary button at rest.
- **Thumb** (`0 1px 0 0 rgb(0 0 0 / 0.6), 0 6px 14px -4px rgb(0 0 0 / 0.7)`): slider thumbs — a printed edge plus hover-off-paper.

Material depth is completed by three print textures: **page grain** (fixed full-viewport SVG `feTurbulence` overlay at opacity **0.1**, `soft-light`, `z-50`, `pointer-events: none` — applied once on `body` via `.grain`), the **sheet grain** (`.bill-sheet::after`: absolute inset overlay, 180px tile, higher-frequency turbulence, opacity **0.14**, `soft-light` — the sheet catches its own light), and **halftone stipple** (`.halftone`: `radial-gradient(currentColor 1.05px, transparent 1.15px)` on a 5px grid; fill inherits `currentColor`). Stipple fills the match meters, the slider band, and avatar fallback tiles.

### Named Rules

**The Flat-Until-Floating Rule.** Shadows are only for surfaces that detach from the sheet (the sheet itself, inputs, overlays, the CTA stamp, thumbs). Entries on the sheet, field notes, tracks, and skeleton bars are flat tonal steps — never shadowed.

## Shapes

Rounded but disciplined print geometry, mapped to print logic: **12px** (`rounded-xl`) is furniture — search strip, listbox, CTA, seed chip, state panels, loading theater. **8px** (`rounded-lg`) is the printed object itself — the bill sheet, avatars, listen/retry buttons. **2px** (`rounded-sm`) is ticket-stub sharp — preset chips, halftone fill bands, skeleton bars. **Full rounds** are reserved for slider thumbs, spinner, and the clear button. Focus outlines get 2px radius.

Borders are 1px `line` everywhere; there are no borderless surfaces except ghost buttons at rest (which gain `border-fluoro` on interaction states). **Dashed borders are a semantic, not a style**: dashed `line` means *not yet real or not yet connected* — the continuous tether rail behind entry content, the ghost sheet's dashed outline, ghost sleeves. If it's dashed, it's a promise, never a control.

## Components

### The bill sheet (results)

Results are **one continuous printed sheet, not five cards**:

- **Header lockup** (`mb-5 border-y border-line py-4`): Bricolage 800 uppercase display heading, 26–40px clamp, line-height 1.02 — "Five for people who love {seed}", the seed name in fluoro. Sub-line in mono 11px caps, tracking 0.18em, mute: "Tonight's bill · {bridge label}".
- **Sheet container**: `<ol class="bill-sheet">` — `panel` fill, `rounded-lg`, 1px `line` border, sheet-lift shadow, `overflow-hidden` (this is what crops the numerals at the trim edge), plus its own grain layer.
- **Entries** (`<li>`): transparent, unboxed, unshadowed; separated by a hairline `border-t border-line` (first entry instead gets extra head room, `pt-6`); `py-5 pr-4 sm:pr-6`; `.unfold` reveal staggered 90ms per entry.
- **Entry anatomy**: a numeral column (64px mobile / 80px desktop, `w-16`/`sm:w-20`, pulled left by a −6/−8px negative margin so the first stroke kisses the trim) holding the folio numeral; then the content column with `border-l border-dashed border-line pl-4` — because entries stack flush, these dashes read as **one continuous tether rail** running the sheet's full height. Content: 56px avatar, name (18px/800, truncated), count line (compact number in ink + unit in mute caps), genre line (mono 11px caps, max 3 joined by `·`), the match meter, the field note, and a footer row: "Tethered to {seed} via {up to 2 shared tags joined by '&' — else the bridge label}" (12px mute) + the ink Listen button.
- **Folio numeral device**: Bricolage 800 60/72px, ink, `.misregistered` — a fluoro plate offset 2px (`text-shadow: 2px 0 0 rgb(255 72 176 / 0.5)`), the classic print-misregistration flaw, worn proudly. Decorative (`aria-hidden`); `sr-only` "Number N of 5" carries rank.
- **Match meter:** 8px-tall band — 3px `raised` track, halftone fluoro fill to `score%` (`rounded-sm`, matching the ticket-stub vocabulary), and a 3px × 16px **ink needle tick** at the score position (`.needle` damped transition). Label row above: tier in fluoro mono caps left, `N% scene match` in mono mute right. Decorative (`aria-hidden`); the tier label carries the meaning.
- **Field note:** plain mono 13px `ink/90` directly on the sheet — no inset box, no fill, no radius. The margin note printed where it belongs.

### Buttons

- **Shape:** 12px radius for the stamp; 8px for small actions; pressed-travel on everything.
- **Primary stamp** ("Find hidden gems" / "Press again · 10K → 50K"): full-width fluoro fill, ground text, Bricolage 800 16–18px tracking-tight, 16px vertical padding, CTA shadow. Hover: `fluoro-deep` + ink text. Disabled/pending: `raised` fill, `faint` text, no shadow, `cursor-not-allowed`; label swaps to "Digging…".
- **Ink button** ("Listen on Spotify"): ink fill, ground text, 12px bold uppercase, 8px radius, 44px min height, external-link arrow glyph; opens in a new tab. Hover: fluoro fill.
- **Ghost button** ("Change", "Try again"): bordered, 44px min height, bold 14px. Hover: `border-fluoro` — the sanctioned fluoro hover destination.
- **Pressed-travel (`.press`):** every button sinks `translateY(1.5px)` on `:active` (90ms ease-out; background 120ms). Never disabled from a control.

### Chips

- **Preset range chips** (1K–10K, 10K–50K, 50K–100K, 100K–500K, Custom): **ticket-stub sharp corners** (`rounded-sm`), `panel` fill, `line` border, mono 12px **uppercase** tracking-wider, 44px min height, `aria-pressed`, descriptive `title`. Active: fluoro fill, ground text, `border-fluoro`. Inactive hover: `border-faint` + ink text. "Custom" is live — activating it focuses the min slider thumb. When a preset matches the current band, its caption prints under the readout (not hover-only).
- **Seed chip**: 12px-radius panel with a **`fluoro/60` border** — the chip's fluoro allocation. Avatar 48px, name bold ink, genres in mono label caps, ghost "Change" button.

### Inputs / Fields

- **Search combobox:** 12px radius, `panel` fill, `line` border, lifted-input shadow, 52px tall, 16px horizontal padding. Magnifier glyph in mute; placeholder "Search an artist…" in mute; `focus-within` upgrades the border to `ink`. Loading shows a 16px spinner. Clear button: 44px round ghost, X glyph. Error line beneath in mono 12px mute with `role="status"`.
- **Listbox:** attached panel, 12px radius, overlay shadow, inner padding, capped height. Rows: 8px radius, avatar 44px, name 14px semibold, genres mono label caps; active row `raised` fill. Full ARIA combobox pattern (see Accessibility).
- **Language picker:** mono 12px uppercase select in the masthead, `panel` fill, 8px radius, 44px min height; writes the `hg_locale` cookie.
- **Dual-thumb range slider:** two overlaid native inputs (`.range-input`) over one 3px `raised` track. The selected band is a **halftone fluoro fill** (16px tall, 2px radius, 200ms ease-out). Thumbs: 28px (WebKit) / 26px (Firefox) circles — **`ground` discs with a 3px fluoro radial core** (`radial-gradient(circle, fluoro 0 3px, …)`), 2px `ink` border, thumb shadow, `grab` cursor; hover border → **fluoro**; focus-visible → ink outline on the thumb. Logarithmic axis (1K–5M, 1000 steps) with mono 11px tick labels (1K / 10K / 100K / 1M) and a live mono readout: `10K → 50K` (fluoro arrow) + unit label, `aria-live="polite"`, values snapped to a 1-2-5 ladder.

### Navigation

No nav bars. The masthead (wordmark + tagline + language picker) and the colophon footnote strip are the only page furniture; wayfinding is the sticky rail and the pinned run control.

### Signature: loading — theater first, stinger after

Two modes of one narrated run (`MIN_RUN_MS = 2100` applies only to the first):

- **Full theater (first dig):** a `role="status"` 12px-radius panel: Bricolage 700 16px headline ("Finding artists similar to …"), a 4px `raised` track carrying the **fluoro needle** sweeping left 8% → 78% → settling 30% over 2.2s infinite (`.needle-sweep`), then four mono 13px printed stages advancing every 620ms ("Reading X's scene" → "Pressing the top five"). Done steps: fluoro check glyph, `mute` text struck through in `line`; pending: `faint` at 35% opacity; current: ink, `aria-current="step"`. Never a bare spinner.
- **Compact stinger (re-runs):** a one-line strip — 8px-radius panel, mini needle-sweep bar, "Digging…" in ink, current stage right-aligned in mono 11px caps mute. An opening act, not a toll booth.
- **Mobile pinned strip:** while digging, the pinned bar renders the same mini sweep + "Digging…" (`role="status"`) instead of competing with the theater panel.

### Signature: the persistent run control

Neither CTA ever vanishes. After a bill lands, both the pinned mobile bar and the desktop rail button relabel to the band they will run next — `Press again · {min} → {max}` (en) / `Montar cartaz · {min} → {max}` (pt-BR), formatted through `formatCompact` with the fluoro arrow baked into the copy. The loop never dead-ends, and range edits are never silent.

### Signature: ghost bill preview

The form-phase results column previews the printed sheet to come, **matching real sheet geometry**: one `bill-sheet` at 50% opacity with a **dashed** `line` outline (it's a promise), three `aria-hidden` rows separated by the same hairline `border-t` rules, numerals in the same 60px size cropped at the same trim margin (in `faint`), dashed 56px sleeves, `raised` bars. Purely decorative; never interactive.

### Avatars

56px (entries) / 48px (seed chip) / 44px (list rows), 8px radius, `object-cover`. Fallback (no artwork): halftone stipple tile on `raised` with `line` border and a fluoro Bricolage 800 uppercase monogram — never a broken frame.

### States

Five phases, all rendered in the results column: **form** (ghost bill), **loading** (theater/stinger per above), **done** (the bill sheet), **empty** (panel: "Nothing in that range yet."; when the bridge reports the pool's actual span, offers a suggested band button that runs it immediately, else a fluoro "Widen the range" stamp that halves the min / doubles the max and re-runs), **error** (`role="alert"` panel with per-code friendly copy — CONFIG_MISSING, RATE_LIMITED (with humanized quota countdown), SPOTIFY_DOWN, INVALID_ARTIST, BAD_REQUEST, NO_RESULTS — and a bordered retry button). Raw API errors never surface; search-empty gets its own inline panel ("No artists found.").

### Internationalization

Full **en + pt-BR** parity. Locale resolves server-side from the `hg_locale` cookie, falling back to `Accept-Language` parsing; the masthead picker overrides and persists (cookie + localStorage), swapping every string instantly via the i18n context. **Explanations are composed on the client from structured signals** (`buildExplanation` in `src/lib/discovery/explain.ts`): four deterministic templates per bridge (Last.fm similarity vs Deezer related-artists), rotated by a stable hash of the (seed, artist) pair so a bill reads like five written entries, never one sentence stamped five times. Templates state only real signals — specific shared tags, audience size vs the seed's, the bridge's match score — and never invent claims; switching language re-renders every explanation on the spot.

### Motion primitives

- **`.press`** — 90ms ease-out sink (1.5px) + shadow/background 90–120ms. All controls.
- **`.needle`** — damped 650ms `cubic-bezier(0.22, 0.9, 0.28, 1.08)` for the meter tick and any instrument-like pointer.
- **`.unfold`** — 520ms clip-path reveal, 90ms/entry stagger. Sheet entries only.
- **`.needle-sweep`** — 2.2s loading sweep (8% → 78% → 30%), `cubic-bezier(0.4, 0, 0.2, 1)`, infinite — full-size in the theater, mini in the stinger and pinned strip.
- **Kill-switch:** `prefers-reduced-motion: reduce` forces every animation/transition to 0.01ms, single iteration, globally (`*`, `*::before`, `*::after`); programmatic scroll falls back to `"auto"`. New motion must degrade under this rule.

### Accessibility contract

- **Targets ≥44px**: preset chips (`min-h-11`), listen/retry/change buttons (`min-h-11`), language picker (`min-h-11`), clear button (`size-11`), slider hit-area container (`h-11`).
- **Live region**: one `sr-only` `role="status"` `aria-live="polite"` element announces phase changes ("Searching for underground artists", "5 recommendations found", …); loading panels and the pinned strip each carry their own `role="status"`.
- **Combobox pattern**: `role="combobox"` + `aria-expanded` + `aria-controls` + `aria-autocomplete="list"` + `aria-activedescendant`; listbox/options with `aria-selected`; ArrowUp/Down wrap, Enter picks (active or first), Escape closes; outside-pointer closes; debounce with request-sequence cancellation and per-session cache.
- **Sliders**: each native input labeled (`aria-label`), values exposed via `aria-valuetext` ("20K", not positions); readout is `aria-live="polite"`.
- **Rank is not color-only**: folio numerals are decorative with `sr-only` "Number N of 5"; loading steps use `aria-current`.
- **Pinned-bar collisions**: results column uses `scroll-mt-28` so scrolled-into-view content clears the fixed bar; mobile bottom padding reserves its height.
- **Focus**: single global rule — 2px `ink` outline, 2px offset, 2px radius (`:focus-visible`); search uses `focus-within` border upgrade; slider thumbs get the outline on the thumb itself. Fluoro is never a focus indicator.

### Browser surfaces

The chrome carries the world: `color-scheme: dark`; themed scrollbar (`raised` thumb on `ground` track); text selection inverted to ink-on-ground; `themeColor: #131017`; `text-rendering: optimizeLegibility`. Any new browser-facing surface (context menus, autofill, native controls) must be themed to the same tokens.

## Do's and Don'ts

### Do:

- **Do** compose results as ONE continuous sheet — `panel` stock, hairline `border-t` rules, cropped misregistered folios, one dashed tether rail — and let the sheet be the frame.
- **Do** restrict fluoro to the discovery-signal inventory (CTA stamps, seed name in the lockup, match meters/labels, misregistration ghosts, active chip + slider fill + thumb cores, seed-chip border, readout arrow, loading needle/checks, avatar fallback) — plus hover destinations leading to them.
- **Do** set every number, unit, label, and status in Chivo Mono; every persuasive sentence in Bricolage Grotesque.
- **Do** format audience counts compact and locale-aware through `formatCompact`, name the metric with the bridge's unit, and keep attribution in the colophon — raw API numbers never reach the UI.
- **Do** give every interactive control `.press` travel, a 44px target, and one of the shadow-vocabulary values *only if it floats*.
- **Do** use dashed `line` borders exclusively for promises: the tether rail, the ghost sheet outline, ghost sleeves.
- **Do** keep the run control permanent: pinned bar and rail CTA survive results, labeled with the band they'll run; keep re-runs on the compact stinger, reserving full theater for the first dig.
- **Do** honor the reduced-motion kill-switch for any new animation, and route all user-facing copy through the i18n dictionaries (en + pt-BR).

### Don't:

- **Don't** regress entries into floating cards — no per-entry borders, fills, shadows, or rounded boxes on the sheet.
- **Don't** use fluoro for body text, default borders, backgrounds of non-discovery chrome, or focus indicators — ink is the focus color.
- **Don't** invent a fourth text tone beyond ink/mute/faint, or a surface beyond ground/panel/raised.
- **Don't** fabricate precision: no invented percentages, no decimal listener counts, no match tiers beyond the four named ones, no explanation claims beyond the structured signals.
- **Don't** reduce loading to a bare spinner — narrated theater on first dig, stinger on re-runs; don't force the 2100ms floor onto re-runs either.
- **Don't** hide or remove the run control in any phase, or let scrolled content collide with the pinned bar.
- **Don't** add new radii outside 2/8/12/full, or colored/directional shadows to the vocabulary.
- **Don't** place content above the grain overlays' spirit: no full-bleed flat-color sections without the stock's tonal steps; pure `#000`/`#fff` and neutral greys are off-palette.

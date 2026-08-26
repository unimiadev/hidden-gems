/**
 * Number formatting for listener counts.
 * Raw API numbers never reach the UI: everything passes through here so
 * users see "9,400", "47K", "1.2M" (en) or "9.400", "47,2 mil", "1,2 mi"
 * (pt-BR) — never 9432 or 1200000.
 */

export type FormatLocale = "en" | "pt-BR";

const INTL_LOCALE: Record<FormatLocale, string> = {
  en: "en-US",
  "pt-BR": "pt-BR",
};

export function formatFull(n: number, locale: FormatLocale = "en"): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale] ?? "en-US").format(
    Math.round(n),
  );
}

export function formatCompact(n: number, locale: FormatLocale = "en"): string {
  if (!Number.isFinite(n) || n < 0) return locale === "pt-BR" ? "0" : "0";
  if (n < 10_000) return formatFull(n, locale);
  if (n < 1_000_000) {
    const k = n / 1_000;
    const rounded = k >= 100 ? Math.round(k) : Math.round(k * 10) / 10;
    return locale === "pt-BR"
      ? `${String(rounded).replace(".", ",")} mil`
      : `${trimZero(rounded)}K`;
  }
  const m = n / 1_000_000;
  const roundedM = m >= 100 ? Math.round(m) : Math.round(m * 10) / 10;
  return locale === "pt-BR"
    ? `${String(roundedM).replace(".", ",")} mi`
    : `${trimZero(roundedM)}M`;
}

function trimZero(v: number): string {
  return Number.isInteger(v) ? String(v) : String(v);
}

/** Parse user input like "20k", "1.2m", "50,000" into a listener count. */
export function parseListenerInput(raw: string): number | null {
  const cleaned = raw.trim().toLowerCase().replace(/,/g, "");
  if (!cleaned) return null;
  const match = cleaned.match(/^(\d+(?:\.\d+)?)\s*(k|m)?$/);
  if (!match) return null;
  const base = parseFloat(match[1]);
  if (!Number.isFinite(base)) return null;
  const scale = match[2] === "k" ? 1_000 : match[2] === "m" ? 1_000_000 : 1;
  return Math.round(base * scale);
}

/** Snap to the nearest 1-2-5 ladder step so numbers read like print. */
export function snap(value: number): number {
  const exponent = Math.floor(Math.log10(value));
  const magnitude = 10 ** exponent;
  const mantissa = value / magnitude;
  const ladder = mantissa < 1.5 ? 1 : mantissa < 3.5 ? 2 : mantissa < 7.5 ? 5 : 10;
  return ladder * magnitude;
}

/**
 * Suggest a listener band around an observed size span (the scene graph's
 * actual pool), padded ~20% and snapped to printable numbers.
 */
export function suggestBand(
  poolRange: { min: number; max: number } | null,
): { min: number; max: number } | null {
  if (!poolRange || poolRange.max <= poolRange.min) return null;
  const min = Math.max(100, snap(poolRange.min * 0.8));
  const max = Math.max(min * 2, snap(poolRange.max * 1.2));
  return { min, max };
}

export const PRESET_RANGES = [
  { id: "dorm", label: "1K–10K", min: 1_000, max: 10_000 },
  { id: "basement", label: "10K–50K", min: 10_000, max: 50_000 },
  { id: "club", label: "50K–100K", min: 50_000, max: 100_000 },
  { id: "festival", label: "100K–500K", min: 100_000, max: 500_000 },
] as const;

/** Venue-scale captions — the room-size metaphor, metric-agnostic. */
export const PRESET_CAPTIONS: Record<string, string> = {
  dorm: "bedroom tapes",
  basement: "hidden gems",
  club: "club crowds",
  festival: "festival stages",
};

export type PresetId = (typeof PRESET_RANGES)[number]["id"] | "custom";

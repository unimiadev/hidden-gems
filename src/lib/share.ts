import type { ListenerRange } from "./types";
import type { Locale } from "./i18n/locale";

type SharedArtist = { id: string; name: string; deezerId?: string; imageUrl?: string | null };

export function isArtistPhoto(value: unknown): value is string {
  return typeof value === "string" && /^https:\/\/(?:i|mosaic)\.scdn\.co\/[a-zA-Z0-9/_-]{1,512}$/.test(value);
}

export interface SharedDiscovery {
  version: 1;
  locale: Locale;
  seed: SharedArtist;
  range: ListenerRange;
  bridge: "lastfm" | "deezer";
  artists: (SharedArtist & { score?: number })[];
}

export function sharePath(selection: SharedDiscovery) {
  const bytes = new TextEncoder().encode(JSON.stringify(selection));
  const token = btoa(Array.from(bytes, b => String.fromCharCode(b)).join(""))
    .replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  return "/d/" + token;
}

export function readSelection(token: string): SharedDiscovery | null {
  if (token.length > 8000 || !/^[\w-]+$/.test(token)) return null;
  try {
    const bytes = Uint8Array.from(atob(token.replaceAll("-", "+").replaceAll("_", "/")), c => c.charCodeAt(0));
    const value = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    const artist = (a: SharedArtist) => a && typeof a.id === "string" && /^[a-zA-Z0-9]+$/.test(a.id)
      && typeof a.name === "string" && a.name.length > 0 && a.name.length <= 512
      && (a.deezerId === undefined || (typeof a.deezerId === "string" && /^\d+$/.test(a.deezerId)))
      && (a.imageUrl == null || isArtistPhoto(a.imageUrl));
    if (value?.version !== 1 || !["en", "pt-BR"].includes(value.locale)
      || !["deezer", "lastfm"].includes(value.bridge) || !artist(value.seed)
      || !Number.isSafeInteger(value.range?.min) || !Number.isSafeInteger(value.range?.max)
      || value.range.min < 0 || value.range.max < value.range.min
      || !Array.isArray(value.artists) || !value.artists.length || value.artists.length > 5
      || !value.artists.every((a: SharedArtist & { score?: number }) => artist(a) && (a.score === undefined || (Number.isInteger(a.score) && a.score >= 0 && a.score <= 100)))) return null;
    return value;
  } catch {
    return null;
  }
}

export function rangeLabel(s: SharedDiscovery) {
  const format = new Intl.NumberFormat(s.locale);
  const unit = s.bridge === "deezer" ? (s.locale === "en" ? "fans" : "fãs")
    : (s.locale === "en" ? "listeners" : "ouvintes");
  return format.format(s.range.min) + " – " + format.format(s.range.max) + " " + unit;
}

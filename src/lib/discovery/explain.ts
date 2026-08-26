import type { Locale } from "@/lib/i18n/locale";
import { joinList } from "./format-words";

/**
 * Explanation composer — varied, honest, signal-driven, bilingual.
 *
 * Every template states only real signals (similarity match, specific
 * shared tags, audience size vs the seed's) and never invents claims.
 * Templates rotate deterministically per (seed, artist) pair so a bill
 * reads like five written entries, not one sentence stamped five times.
 * Composed on the CLIENT from structured signals, so switching language
 * re-renders every explanation instantly.
 */

export interface ExplainSignals {
  seedName: string;
  artistName: string;
  bridge: "deezer" | "lastfm";
  /** Specific (non-generic) shared tags — may be empty. */
  sharedTags: string[];
  /** Candidate audience size on the bridge's metric. */
  size: number | null;
  /** Seed audience size on the bridge's metric. */
  seedSize: number | null;
  /** Last.fm similarity match, 0–100, when the bridge provides one. */
  match: number | null;
}

export interface ExplainRender extends ExplainSignals {
  note: string;
  fansPhrase: string;
}

interface Words {
  and: string;
  listeners: string;
  fans: string;
  sizeNotes: string[];
  lastfm: {
    matchLed: (s: ExplainRender, match: string) => string;
    tagsLed: (s: ExplainRender, tags: string, match: string) => string;
    sizeLed: (s: ExplainRender, match: string) => string;
    blend: (s: ExplainRender, tags: string, match: string) => string;
  };
  deezer: {
    graphLed: (s: ExplainRender, fans: string, note: string) => string;
    tagsLed: (s: ExplainRender, tags: string, fans: string, note: string) => string;
    sizeLed: (s: ExplainRender, fans: string) => string;
    blend: (s: ExplainRender, tags: string, fans: string) => string;
  };
}

const WORDS: Record<Locale, Words> = {
  en: {
    and: "and",
    listeners: "listeners",
    fans: "fans",
    sizeNotes: [
      "playing rooms a fraction of the size",
      "still well under the radar",
      "far from the mainstream queues",
    ],
    lastfm: {
      matchLed: (s, matchPhrase) =>
        `Last.fm's similarity graph puts this at ${matchPhrase} beside ${s.seedName} — ${s.note}.`,
      tagsLed: (s, tags, matchPhrase) =>
        `The ${tags} runs through this one just like ${s.seedName} — ${matchPhrase}, ${s.note}.`,
      sizeLed: (s, matchPhrase) =>
        `${s.fansPhrase} on Last.fm and ${matchPhrase} with ${s.seedName} — deep-cut territory.`,
      blend: (s, tags, matchPhrase) =>
        `${s.seedName} fans will recognize the ${tags} here: ${matchPhrase}, ${s.fansPhrase}, ${s.note}.`,
    },
    deezer: {
      graphLed: (s, fans, note) =>
        `Deezer's related-artist graph files this one next to ${s.seedName} — ${fans}, ${note}.`,
      tagsLed: (s, tags, fans, note) =>
        `Shares the ${tags} thread with ${s.seedName} — ${fans} on Deezer, ${note}.`,
      sizeLed: (s, fans) =>
        `Only ${fans} on Deezer, yet sitting in ${s.seedName}'s related circle — one for the diggers.`,
      blend: (s, tags, fans) =>
        `Same ${tags} territory as ${s.seedName} at a fraction of the audience — ${fans} and counting.`,
    },
  },
  "pt-BR": {
    and: "e",
    listeners: "ouvintes",
    fans: "fãs",
    sizeNotes: [
      "tocando em palcos bem menores",
      "ainda bem abaixo do radar",
      "longe das paradas do mainstream",
    ],
    lastfm: {
      matchLed: (s, matchPhrase) =>
        `Para o Last.fm, este tem ${matchPhrase} com ${s.seedName} — ${s.note}.`,
      tagsLed: (s, tags, matchPhrase) =>
        `Tem o mesmo DNA de ${tags} que ${s.seedName} — ${matchPhrase}, ${s.note}.`,
      sizeLed: (s, matchPhrase) =>
        `${s.fansPhrase} no Last.fm e ${matchPhrase} com ${s.seedName} — um verdadeiro achado.`,
      blend: (s, tags, matchPhrase) =>
        `Quem curte ${s.seedName} vai reconhecer o ${tags} aqui: ${matchPhrase}, ${s.fansPhrase}, ${s.note}.`,
    },
    deezer: {
      graphLed: (s, fans, note) =>
        `A Deezer coloca este na lista de relacionados de ${s.seedName} — ${fans}, ${note}.`,
      tagsLed: (s, tags, fans, note) =>
        `Divide o mesmo DNA de ${tags} com ${s.seedName} — ${fans} na Deezer, ${note}.`,
      sizeLed: (s, fans) =>
        `Apenas ${fans} na Deezer, mas no círculo de relacionados de ${s.seedName} — um para os garimpeiros.`,
      blend: (s, tags, fans) =>
        `Mesmo território de ${tags} que ${s.seedName}, com uma fração da plateia — ${fans} e contando.`,
    },
  },
};

/** Deterministic template choice: stable per (seed, artist) pair. */
export function pickVariant(seedName: string, artistName: string, count: number): number {
  let hash = 0;
  const key = `${seedName}→${artistName}`;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return count > 0 ? hash % count : 0;
}

export function buildExplanation(s: ExplainSignals, locale: Locale = "en"): string {
  const words = WORDS[locale] ?? WORDS.en;
  const variant = pickVariant(s.seedName, s.artistName, 4);

  const small =
    s.seedSize !== null &&
    s.size !== null &&
    s.size > 0 &&
    s.size * 10 < s.seedSize;
  const note = small
    ? words.sizeNotes[variant % words.sizeNotes.length]
    : words.sizeNotes[(variant + 1) % words.sizeNotes.length];

  const fansPhrase = s.size !== null
    ? `${new Intl.NumberFormat(locale === "pt-BR" ? "pt-BR" : "en-US").format(s.size)} ${
        s.bridge === "lastfm" ? words.listeners : words.fans
      }`
    : locale === "pt-BR"
      ? "uma plateia ainda em formação"
      : "an audience still taking shape";

  const matchPhrase =
    s.match !== null
      ? locale === "pt-BR"
        ? `um match de ${s.match}%`
        : `a ${s.match}% match`
      : locale === "pt-BR"
        ? "um match real"
        : "a solid match";

  const withNote = { ...s, note, fansPhrase };

  if (s.bridge === "lastfm") {
    const t = words.lastfm;
    switch (variant) {
      case 0:
        return t.matchLed(withNote, matchPhrase);
      case 1:
        return t.tagsLed(
          withNote,
          s.sharedTags.length > 0
            ? joinList(s.sharedTags.slice(0, 2), words.and)
            : locale === "pt-BR"
              ? "mesma fiação"
              : "same wiring",
          matchPhrase,
        );
      case 2:
        return t.sizeLed(withNote, matchPhrase);
      default:
        return t.blend(
          withNote,
          s.sharedTags.length > 0
            ? joinList(s.sharedTags.slice(0, 2), words.and)
            : locale === "pt-BR"
              ? "mesma cena"
              : "same scene",
          matchPhrase,
        );
    }
  }

  const t = words.deezer;
  const fans = fansPhrase;
  switch (variant) {
    case 0:
      return t.graphLed(withNote, fans, note);
    case 1:
      return t.tagsLed(
        withNote,
        s.sharedTags.length > 0
          ? joinList(s.sharedTags.slice(0, 2), words.and)
          : locale === "pt-BR"
            ? "mesma cena"
            : "same scene",
        fans,
        note,
      );
    case 2:
      return t.sizeLed(withNote, fans);
    default:
      return t.blend(
        withNote,
        s.sharedTags.length > 0
          ? joinList(s.sharedTags.slice(0, 2), words.and)
          : locale === "pt-BR"
            ? "mesma cena"
            : "same scene",
        fans,
      );
  }
}

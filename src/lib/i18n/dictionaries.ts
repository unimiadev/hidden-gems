import type { Locale } from "./locale";

/**
 * UI dictionary. English is the source of truth; pt-BR must satisfy the
 * same shape (enforced by the Dictionary type).
 */

const en = {
  // Masthead
  tagline: "An underground wire service",
  languageLabel: "Language",

  // Hero
  heroTitle: "Discover artists before everyone else does.",
  heroBody:
    "Pick an artist you love, choose how small the rooms should get, and we'll press you a bill of five worth hearing first.",

  // Search
  searchLabel: "Who do you want to discover around?",
  searchPlaceholder: "Search an artist…",
  clearSearch: "Clear search",
  searchEmptyTitle: "No artists found.",
  searchEmptyBody: "Try searching for another artist.",
  searchUnavailable: "Search is unavailable right now — try again in a moment.",
  seedChange: "Change",
  seedFallbackGenre: "Seed artist",

  // Range
  rangeHeading: "How underground?",
  rangeGroupLabel: "Listener range presets",
  rangeMin: (unit: string) => `Minimum ${unit}`,
  rangeMax: (unit: string) => `Maximum ${unit}`,
  custom: "Custom",
  presetCaptions: {
    dorm: "bedroom tapes",
    basement: "hidden gems",
    club: "club crowds",
    festival: "festival stages",
  } as Record<string, string>,

  // CTA
  cta: "Find hidden gems",
  ctaPending: "Digging…",

  // Loading
  loadingTitle: (seed: string) => `Finding artists similar to ${seed}…`,
  loadingAria: "Finding hidden gems",
  loadingSteps: {
    scene: (seed: string) => `Reading ${seed}'s scene`,
    dig: (bridge: string) => `Digging through ${bridge}`,
    sizes: "Checking audience sizes",
    press: "Pressing the top five",
  },

  // Results
  billHeading: "Tonight's bill",
  billSub: (seed: string) => `Five for people who love ${seed}`,
  matchLabels: {
    "strong-match": "Strong match",
    "very-similar": "Very similar",
    similar: "Similar",
    "discovery-match": "For the diggers",
  } as Record<string, string>,
  sceneMatch: (score: number) => `${score}% scene match`,
  rankOf: (rank: number, total: number) => `Number ${rank} of ${total}`,
  tetheredTo: (seed: string) => `Tethered to ${seed} via`,
  listenOnSpotify: "Listen on Spotify",
  pressAnother: "Press another bill",
  rerunLabel: (min: string, max: string) => `Press again · ${min} → ${max}`,

  // Empty state
  emptyTitle: "Nothing in that range yet.",
  emptyScenePlays: (min: string, max: string, unit: string) =>
    `This scene plays between ${min} and ${max} ${unit} — your band sits outside it.`,
  emptyGeneric: (unit: string) =>
    `This scene is playing bigger rooms than you asked for. Try widening your ${unit} range.`,
  emptySuggest: (min: string, max: string) => `Dig ${min}–${max} instead`,
  emptyWiden: "Widen the range",

  // Errors
  errorTitle: (code: string) => {
    const map: Record<string, string> = {
      CONFIG_MISSING: "Setup needed.",
      RATE_LIMITED: "We couldn't reach Spotify right now.",
      SPOTIFY_DOWN: "We couldn't reach Spotify right now.",
      INVALID_ARTIST: "That artist seems to be missing.",
      BAD_REQUEST: "Something went wrong with that request.",
      NO_RESULTS: "No artists found.",
    };
    return map[code] ?? map.SPOTIFY_DOWN;
  },
  errorBody: (code: string) => {
    const map: Record<string, string> = {
      CONFIG_MISSING:
        "This server has no Spotify credentials yet. Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to .env.local and restart.",
      RATE_LIMITED: "Too many requests in a short burst. Try again in a moment.",
      SPOTIFY_DOWN: "Try again in a moment.",
      INVALID_ARTIST:
        "It may have been removed from Spotify. Pick another artist and dig again.",
      BAD_REQUEST: "Pick an artist and set a range, then try again.",
      NO_RESULTS: "Try widening your range or picking another artist.",
    };
    return map[code] ?? map.SPOTIFY_DOWN;
  },
  retry: "Try again",
  quotaTitle: "Spotify's daily limit was reached.",
  quotaBody: (human: string) =>
    `This app used its development-mode quota for today — Spotify caps new apps hard. It resets automatically; try again in ${human}.`,
  quotaMinutes: (n: number) => `about ${n} minutes`,
  quotaHours: (n: number) => `about ${n} hours`,

  // Units & attributions (keyed by bridge)
  units: {
    fans: "fans",
    listeners: "listeners",
  } as Record<string, string>,
  attribution: {
    deezer: "Deezer fan counts",
    lastfm: "Last.fm listener counts",
  } as Record<string, string>,

  // Colophon
  colophon: (unit: string, attribution: string) =>
    `*Identity, artwork, and links from Spotify. Scene graph and ${unit} from ${attribution} — a different measure than Spotify monthly listeners, so treat bands as room size, not gospel.`,

  // Announcements
  announceLoading: "Searching for underground artists",
  announceResults: (n: number) => `${n} recommendations found`,
  announceEmpty: "No artists found in that range",
  announceError: "Something went wrong",
};

export type Dictionary = typeof en;

const ptBR: Dictionary = {
  tagline: "Correspondente do underground",
  languageLabel: "Idioma",

  units: {
    fans: "fãs",
    listeners: "ouvintes",
  } as Record<string, string>,
  attribution: {
    deezer: "contagens de fãs da Deezer",
    lastfm: "contagens de ouvintes do Last.fm",
  } as Record<string, string>,

  heroTitle: "Descubra artistas antes de todo mundo.",
  heroBody:
    "Escolha um artista que você ama, defina o tamanho da plateia e a gente garimpa cinco artistas menores para você ouvir primeiro.",

  searchLabel: "A partir de quem você quer garimpar?",
  searchPlaceholder: "Procurar um artista…",
  clearSearch: "Limpar busca",
  searchEmptyTitle: "Nenhum artista encontrado.",
  searchEmptyBody: "Tente buscar por outro artista.",
  searchUnavailable: "A busca está indisponível agora — tente novamente em um momento.",
  seedChange: "Trocar",
  seedFallbackGenre: "Artista de referência",

  rangeHeading: "Quão underground?",
  rangeGroupLabel: "Tamanhos de plateia",
  rangeMin: (unit) => `${unit} mínimo`,
  rangeMax: (unit) => `${unit} máximo`,
  custom: "Personalizado",
  presetCaptions: {
    dorm: "direto do quarto",
    basement: "joias escondidas",
    club: "casas de show",
    festival: "palcos de festival",
  },

  cta: "Encontrar joias escondidas",
  ctaPending: "Garimpando…",

  loadingTitle: (seed) => `Procurando artistas parecidos com ${seed}…`,
  loadingAria: "Procurando joias escondidas",
  loadingSteps: {
    scene: (seed) => `Lendo a cena de ${seed}`,
    dig: (bridge) => `Garimpando em ${bridge}`,
    sizes: "Conferindo o tamanho das plateias",
    press: "Fechando o cartaz com os cinco melhores",
  },

  billHeading: "O cartaz de hoje",
  billSub: (seed) => `Cinco para quem ama ${seed}`,
  matchLabels: {
    "strong-match": "Match forte",
    "very-similar": "Muito similar",
    similar: "Similar",
    "discovery-match": "Para os garimpeiros",
  },
  sceneMatch: (score) => `${score}% de afinidade`,
  rankOf: (rank, total) => `Número ${rank} de ${total}`,
  tetheredTo: (seed) => `Ligado a ${seed} via`,
  listenOnSpotify: "Ouvir no Spotify",
  pressAnother: "Montar outro cartaz",
  rerunLabel: (min: string, max: string) => `Montar cartaz · ${min} → ${max}`,

  emptyTitle: "Nada nessa faixa ainda.",
  emptyScenePlays: (min, max, unit) =>
    `Essa cena toca entre ${min} e ${max} ${unit} — sua faixa está fora dela.`,
  emptyGeneric: (unit) =>
    `Essa cena está tocando em palcos maiores do que você pediu. Tente ampliar sua faixa de ${unit}.`,
  emptySuggest: (min, max) => `Garimpar ${min}–${max} em vez disso`,
  emptyWiden: "Ampliar a faixa",

  errorTitle: (code) => {
    const map: Record<string, string> = {
      CONFIG_MISSING: "Falta configuração.",
      RATE_LIMITED: "Não conseguimos falar com o Spotify agora.",
      SPOTIFY_DOWN: "Não conseguimos falar com o Spotify agora.",
      INVALID_ARTIST: "Esse artista parece ter sumido.",
      BAD_REQUEST: "Algo deu errado com esse pedido.",
      NO_RESULTS: "Nenhum artista encontrado.",
    };
    return map[code] ?? map.SPOTIFY_DOWN;
  },
  errorBody: (code) => {
    const map: Record<string, string> = {
      CONFIG_MISSING:
        "Este servidor ainda não tem credenciais do Spotify. Adicione SPOTIFY_CLIENT_ID e SPOTIFY_CLIENT_SECRET ao .env.local e reinicie.",
      RATE_LIMITED:
        "Muitos pedidos em pouco tempo. Tente novamente em um momento.",
      SPOTIFY_DOWN: "Tente novamente em um momento.",
      INVALID_ARTIST:
        "Ele pode ter sido removido do Spotify. Escolha outro artista e garimpe de novo.",
      BAD_REQUEST: "Escolha um artista e defina uma faixa, então tente de novo.",
      NO_RESULTS: "Tente ampliar a faixa ou escolher outro artista.",
    };
    return map[code] ?? map.SPOTIFY_DOWN;
  },
  retry: "Tentar de novo",
  quotaTitle: "O limite diário do Spotify foi atingido.",
  quotaBody: (human: string) =>
    `A cota diária do modo de desenvolvimento foi usada hoje — o Spotify limita apps novos com rigor. O limite volta sozinho; tente novamente em ${human}.`,
  quotaMinutes: (n: number) => `cerca de ${n} minutos`,
  quotaHours: (n: number) => `cerca de ${n} horas`,

  announceLoading: "Procurando artistas underground",
  announceResults: (n) => `${n} recomendações encontradas`,
  announceEmpty: "Nenhum artista encontrado nessa faixa",
  announceError: "Algo deu errado",

  colophon: (unit, attribution) =>
    `*Identidade, arte e links do Spotify. Grafo de cena e ${unit} vêm de ${attribution} — não são os ouvintes mensais do Spotify; pense neles como uma noção do porte do artista, não um número exato.`,
};

export const dictionaries: Record<Locale, Dictionary> = {
  en,
  "pt-BR": ptBR,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries.en;
}

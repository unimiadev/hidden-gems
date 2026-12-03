/**
 * LastfmService — the higher-quality discovery bridge (optional).
 *
 * Enabled by setting LASTFM_API_KEY. Last.fm provides a real artist
 * similarity graph, community genre tags, and cumulative listener counts.
 * Name-keyed like Deezer; candidates are cross-matched to Spotify by
 * normalized name (see crossmatch.ts).
 *
 * Endpoints used (JSON responses, 5 req/s fair-use):
 *   method=artist.getSimilar  → similar artists with match scores
 *   method=artist.getInfo     → stats (listeners) + top tags
 */

const BASE = "https://ws.audioscrobbler.com/2.0/";

export interface LastfmSimilarArtist {
  name: string;
  /** 0–100, straight from Last.fm's similarity graph. */
  match: number | null;
}

export interface LastfmArtistInfo {
  name: string;
  /** Cumulative unique listeners — Last.fm's audience-size metric. */
  listeners: number | null;
  genres: string[];
}

export function lastfmEnabled(): boolean {
  const key = process.env.LASTFM_API_KEY;
  return typeof key === "string" && key.length > 3 && !key.startsWith("your_");
}

export class LastfmUnavailable extends Error {}

async function lastfmGet<T extends LastfmErrorPayload>(params: Record<string, string>): Promise<T | null> {
  const key = process.env.LASTFM_API_KEY ?? "";
  const query = new URLSearchParams({
    format: "json",
    api_key: key,
    ...params,
  });
  try {
    const res = await fetch(`${BASE}?${query.toString()}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const data: T = await res.json();
    if (data.error === 6 || data.error === 7) return null; // Artist not found.
    if (!res.ok || data.error) throw new LastfmUnavailable();
    return data;
  } catch {
    throw new LastfmUnavailable("Last.fm discovery unavailable");
  }
}

interface LastfmErrorPayload {
  error?: number;
  message?: string;
}

interface LastfmSimilarPayload extends LastfmErrorPayload {
  similarartists?: {
    artist?: Array<{ name?: string; match?: string | number }>;
  };
}

interface LastfmInfoPayload extends LastfmErrorPayload {
  artist?: {
    name?: string;
    stats?: { listeners?: string | number };
    tags?: { tag?: Array<{ name?: string }> };
  };
}

export const lastfmService = {
  async getSimilarArtists(name: string, limit = 30): Promise<LastfmSimilarArtist[] | null> {
    const data = await lastfmGet<LastfmSimilarPayload>({
      method: "artist.getsimilar",
      artist: name,
      limit: String(limit),
    });
    if (!data || data.error) return null;
    return (data.similarartists?.artist ?? [])
      .filter((a): a is { name: string; match: string | number } =>
        typeof a?.name === "string" && a.name.length > 0)
      .map((a) => {
        const raw = typeof a.match === "number" ? a.match : parseFloat(a.match);
        return {
          name: a.name,
          match: Number.isFinite(raw)
            ? Math.round(Math.min(1, Math.max(0, raw)) * 100)
            : null,
        };
      });
  },

  async getArtistInfo(name: string): Promise<LastfmArtistInfo | null> {
    const data = await lastfmGet<LastfmInfoPayload>({
      method: "artist.getinfo",
      artist: name,
      autocorrect: "1",
    });
    const artist = data?.artist;
    if (!data || data.error || !artist || typeof artist.name !== "string") {
      return null;
    }
    const listenersRaw = artist.stats?.listeners;
    const listeners =
      typeof listenersRaw === "number"
        ? listenersRaw
        : typeof listenersRaw === "string"
          ? parseInt(listenersRaw, 10)
          : null;
    return {
      name: artist.name,
      listeners: listeners !== null && Number.isFinite(listeners) ? listeners : null,
      genres: (artist.tags?.tag ?? [])
        .map((t) => (typeof t.name === "string" ? t.name : ""))
        .filter((t) => t.length > 0)
        .slice(0, 4),
    };
  },
};

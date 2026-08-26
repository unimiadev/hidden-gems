import type { Artist } from "@/lib/types";
import type {
  SpotifyArtist,
  SpotifySearchResponse,
} from "./types";
import { spotifyGet } from "./client";

/**
 * SpotifyService — the only place that talks to the Spotify Web API.
 *
 * UI and discovery logic depend on this facade, not on fetch details.
 * Normalizers tolerate malformed payloads: missing images, null genres,
 * weird ids — nothing here throws on unexpected data shapes.
 */

/**
 * Domain artist plus the raw Web API signals the discovery pipeline needs
 * transiently (popularity feeds the listener estimator). UI components
 * should treat this as read-only and never render `popularity`.
 */
export interface SpotifyArtistData extends Artist {
  /** Official 0–100 index from the Web API. null when missing/malformed. */
  popularity: number | null;
}

export interface SearchPage {
  artists: SpotifyArtistData[];
  /** Spotify may cap or omit totals; absent means unknown. */
  total: number | null;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, CacheEntry<unknown>>();

function cached<T>(key: string): T | undefined {
  const hit = cache.get(key) as CacheEntry<T> | undefined;
  if (!hit) return undefined;
  if (hit.expiresAt < Date.now()) {
    cache.delete(key);
    return undefined;
  }
  return hit.value;
}

function store<T>(key: string, value: T): void {
  if (cache.size > 800) cache.clear();
  cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

/** Pick the largest reasonable image (Spotify returns sizes desc). */
export function pickArtistImage(artist: SpotifyArtist): string | null {
  const images = artist.images;
  if (!Array.isArray(images)) return null;
  for (const img of images) {
    if (img && typeof img.url === "string" && img.url.startsWith("https://")) {
      return img.url;
    }
  }
  return null;
}

export function normalizeArtist(raw: SpotifyArtist): SpotifyArtistData | null {
  if (
    !raw ||
    typeof raw.id !== "string" ||
    !raw.id ||
    typeof raw.name !== "string" ||
    !raw.name
  ) {
    return null;
  }
  return {
    id: raw.id,
    name: raw.name,
    imageUrl: pickArtistImage(raw),
    genres: Array.isArray(raw.genres)
      ? raw.genres.filter((g): g is string => typeof g === "string" && g.length > 0)
      : [],
    audienceSize: null,
    spotifyUrl: `https://open.spotify.com/artist/${raw.id}`,
    popularity:
      typeof raw.popularity === "number" && Number.isFinite(raw.popularity)
        ? Math.min(100, Math.max(0, Math.round(raw.popularity)))
        : null,
  };
}

function normalizeList(items: unknown): SpotifyArtistData[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => normalizeArtist(item as SpotifyArtist))
    .filter((a): a is SpotifyArtistData => a !== null);
}

function encodeGenreQuery(genre: string): string {
  return encodeURIComponent(`genre:"${genre.replace(/"/g, "")}"`);
}

export const spotifyService = {
  async searchArtists(query: string, limit = 8): Promise<SearchPage> {
    const q = query.trim();
    if (!q) return { artists: [], total: 0 };
    const key = `search:${q.toLowerCase()}:${limit}`;
    const hit = cached<SearchPage>(key);
    if (hit) return hit;

    const data = await spotifyGet<SpotifySearchResponse>(
      `/search?type=artist&q=${encodeURIComponent(q)}&limit=${limit}`,
    );
    const page: SearchPage = {
      artists: normalizeList(data.artists?.items),
      total:
        typeof data.artists?.total === "number" ? data.artists.total : null,
    };
    store(key, page);
    return page;
  },

  async getArtist(id: string): Promise<SpotifyArtistData | null> {
    const key = `artist:${id}`;
    const hit = cached<SpotifyArtistData | null>(key);
    if (hit !== undefined) return hit;

    const raw = await spotifyGet<SpotifyArtist>(
      `/artists/${encodeURIComponent(id)}`,
    );
    const artist = normalizeArtist(raw);
    store(key, artist);
    return artist;
  },

  /** Batch-fetch full artist objects; missing/invalid ids are skipped. */
  async getArtists(ids: string[]): Promise<SpotifyArtistData[]> {
    const unique = [...new Set(ids)].filter(
      (id) => typeof id === "string" && /^[0-9A-Za-z]{22}$/.test(id),
    );
    const out: SpotifyArtistData[] = [];
    for (let i = 0; i < unique.length; i += 50) {
      const batch = unique.slice(i, i + 50);
      const key = `artists:${batch.join(",")}`;
      const hit = cached<SpotifyArtistData[]>(key);
      if (hit) {
        out.push(...hit);
        continue;
      }
      const data = await spotifyGet<{ artists?: SpotifyArtist[] | null }>(
        `/artists?ids=${batch.join(",")}`,
      );
      const list = normalizeList(data.artists);
      store(key, list);
      out.push(...list);
    }
    return out;
  },

  /**
   * Candidate generation primitive: artists matching a genre filter.
   * This replaces the removed /related-artists endpoint as our source of
   * "artists in the same scene". Swap this method's implementation to
   * change where candidates come from — nothing downstream changes.
   */
  async searchArtistsByGenre(
    genre: string,
    limit = 50,
    offset = 0,
  ): Promise<SearchPage> {
    const key = `genre:${genre}:${limit}:${offset}`;
    const hit = cached<SearchPage>(key);
    if (hit) return hit;

    const data = await spotifyGet<SpotifySearchResponse>(
      `/search?type=artist&q=${encodeGenreQuery(genre)}&limit=${limit}&offset=${offset}`,
    );
    const page: SearchPage = {
      artists: normalizeList(data.artists?.items),
      total:
        typeof data.artists?.total === "number" ? data.artists.total : null,
    };
    store(key, page);
    return page;
  },
};

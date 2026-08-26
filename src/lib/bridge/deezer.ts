/**
 * DeezerService — keyless public API, the default discovery bridge.
 *
 * Spotify stripped genres/popularity/followers from new apps (2025 wave),
 * so the scene graph, audience size, and genre tags now come from Deezer's
 * official public API. Deezer is name-keyed: candidates are cross-matched
 * back to Spotify catalog entries by normalized name (see crossmatch.ts).
 *
 * Endpoints used (all keyless, ~50 req/5s fair-use):
 *   GET /search/artist?q=        → resolve a name to a Deezer artist (nb_fan)
 *   GET /artist/{id}/related     → the related-artist graph (each with nb_fan)
 *   GET /artist/{id}/albums      → album ids (for genre lookup)
 *   GET /album/{id}              → album genres
 */

const BASE = "https://api.deezer.com";

export interface DeezerArtist {
  id: string;
  name: string;
  /** Cumulative fan count — Deezer's audience-size metric. */
  nb_fan: number | null;
  nb_album?: number;
}

async function deezerGet<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}${path}`, {
      cache: "no-store",
      // Deezer fair-use: stay well under 50 req/5s per run.
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

interface DeezerArtistPayload {
  id?: number | string;
  name?: string;
  nb_fan?: number;
  nb_album?: number;
  error?: unknown;
}

function normalizeArtist(raw: DeezerArtistPayload): DeezerArtist | null {
  if (!raw || raw.error || raw.id == null || typeof raw.name !== "string") {
    return null;
  }
  return {
    id: String(raw.id),
    name: raw.name,
    nb_fan: typeof raw.nb_fan === "number" ? raw.nb_fan : null,
    nb_album: typeof raw.nb_album === "number" ? raw.nb_album : undefined,
  };
}

export const deezerService = {
  /** Resolve an artist name to a Deezer artist (exact-ish match preferred). */
  async searchArtist(name: string): Promise<DeezerArtist | null> {
    const data = await deezerGet<{ data?: DeezerArtistPayload[] }>(
      `/search/artist?q=${encodeURIComponent(name)}&limit=5`,
    );
    const items = (data?.data ?? [])
      .map(normalizeArtist)
      .filter((a): a is DeezerArtist => a !== null);
    if (items.length === 0) return null;
    // Prefer an exact (case-insensitive) name match; else first result.
    const wanted = name.trim().toLowerCase();
    return items.find((a) => a.name.toLowerCase() === wanted) ?? items[0];
  },

  /** The related-artist graph for a Deezer artist id. */
  async getRelatedArtists(deezerId: string): Promise<DeezerArtist[]> {
    const data = await deezerGet<{ data?: DeezerArtistPayload[] }>(
      `/artist/${encodeURIComponent(deezerId)}/related`,
    );
    return (data?.data ?? [])
      .map(normalizeArtist)
      .filter((a): a is DeezerArtist => a !== null);
  },

  /** Genre tags from the artist's most recent albums (best effort). */
  async getArtistGenres(deezerId: string, maxAlbums = 3): Promise<string[]> {
    const albums = await deezerGet<{ data?: Array<{ id?: number | string }> }>(
      `/artist/${encodeURIComponent(deezerId)}/albums?limit=${maxAlbums}`,
    );
    const albumIds = (albums?.data ?? [])
      .map((a) => a.id)
      .filter((id): id is number | string => id != null)
      .slice(0, maxAlbums);

    const genres = new Set<string>();
    for (const albumId of albumIds) {
      const album = await deezerGet<{
        genres?: { data?: Array<{ name?: string }> };
      }>(`/album/${encodeURIComponent(String(albumId))}`);
      for (const genre of album?.genres?.data ?? []) {
        if (typeof genre.name === "string" && genre.name.length > 0) {
          genres.add(genre.name);
        }
      }
      if (genres.size >= 3) break;
    }
    return [...genres].slice(0, 4);
  },
};

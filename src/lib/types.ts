/**
 * Hidden Gems — domain model.
 *
 * These types are the contract between infrastructure (Spotify + the
 * discovery bridge), the pipeline, and the UI. The UI never sees raw
 * upstream payloads.
 */

export interface Artist {
  id: string;
  name: string;
  imageUrl: string | null;
  genres: string[];
  /**
   * Audience size on the active bridge's own metric (Deezer fan counts or
   * Last.fm listeners — see DiscoveryResult.source). Spotify no longer
   * exposes any audience field to new apps, so this never comes from
   * Spotify.
   */
  audienceSize: number | null;
  spotifyUrl: string;
  deezerId?: string;
}

export type MatchType =
  | "strong-match"
  | "very-similar"
  | "similar"
  | "discovery-match";

export interface Recommendation {
  artist: Artist;
  /** Transparent composite score, 0–100. Computed, never fabricated. */
  similarityScore: number;
  matchType: MatchType;
  /**
   * Raw bridge match (Last.fm similarity, 0–100) when the candidate came
   * from the seed's direct neighbors; null for deeper hops. The client
   * composes the explanation sentence from these signals so language
   * switching re-renders it instantly.
   */
  match: number | null;
  /** Human explanation signals — text is composed client-side per locale. */
  rank: number;
  viaArtist?: string;
  sharedGenres: string[];
}

export interface ListenerRange {
  min: number;
  max: number;
}

/** Which bridge served the run, so the UI labels units honestly. */
export interface DiscoverySource {
  bridge: "deezer" | "lastfm";
  /** UI unit for the audience-size band, e.g. "fans" / "listeners". */
  sizeUnit: string;
  /** Attribution line for the colophon. */
  sizeAttribution: string;
}

export interface DiscoveryResult {
  seed: Artist;
  recommendations: Recommendation[];
  source: DiscoverySource;
}

/** Typed problem codes shared by API routes and UI. Never raw errors. */
export type ProblemCode =
  | "CONFIG_MISSING"
  | "INVALID_ARTIST"
  | "RATE_LIMITED"
  | "SPOTIFY_DOWN"
  | "NO_RESULTS"
  | "BAD_REQUEST";

export interface DiscoverRequestBody {
  seedArtistId: string;
  range: ListenerRange;
}

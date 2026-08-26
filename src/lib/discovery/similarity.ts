/**
 * SimilarityService — transparent similarity signals.
 *
 * Spotify's related-artists graph AND the genre/popularity fields were
 * removed from the Web API for new apps, so similarity signals now come
 * from the active bridge (Last.fm's match scores when available, or a
 * composite built from Deezer's related graph + fan-count cohesion +
 * album-genre overlap). Everything here is computed or read from an
 * official API — nothing is fabricated.
 */

export function normalizeGenres(genres: string[]): string[] {
  return [...new Set(genres.map((g) => g.trim().toLowerCase()).filter(Boolean))];
}

export function genreOverlap(
  seedGenres: string[],
  candidateGenres: string[],
): { overlap: number; shared: string[] } {
  const a = new Set(normalizeGenres(seedGenres));
  const b = normalizeGenres(candidateGenres);
  const shared = b.filter((g) => a.has(g));
  const union = new Set([...a, ...b]);
  // Jaccard, guarded against empty unions (both artists untagged).
  const overlap = union.size === 0 ? 0 : shared.length / union.size;
  return { overlap, shared };
}

/** 0–1; 1 when both artists sit at the same audience-size magnitude. */
export function sceneCohesion(
  seedSize: number | null,
  candidateSize: number | null,
): number {
  if (seedSize === null || candidateSize === null) return 0.5;
  const distance = Math.abs(
    Math.log10(Math.max(seedSize, 1)) - Math.log10(Math.max(candidateSize, 1)),
  );
  return Math.max(0, 1 - distance / 2);
}

export type MatchType =
  | "strong-match"
  | "very-similar"
  | "similar"
  | "discovery-match";

export function matchTypeFor(score: number): MatchType {
  if (score >= 85) return "strong-match";
  if (score >= 70) return "very-similar";
  if (score >= 55) return "similar";
  return "discovery-match";
}

import type { ListenerRange, Recommendation } from "@/lib/types";
import { matchTypeFor } from "./similarity";

/**
 * RankingService — pure functions, no I/O, fully unit-testable.
 *
 * Pipeline contract (documented per the product brief):
 *
 *   candidate artists
 *     ↓ dropInvalid        — remove the seed itself, malformed entries
 *     ↓ filterByRange      — keep only artists inside the audience band
 *     ↓ rankCandidates     — similarity dominates; range fit breaks ties
 *     ↓ takeTop            — exactly N recommendations, ranked
 *
 * Every function operates on ScoredCandidate so UI-facing data and ranking
 * data never drift apart. The audience size is the active bridge's own
 * metric (Deezer fans / Last.fm listeners) — the band mechanic is
 * unit-agnostic.
 */

export const RECOMMENDATION_COUNT = 5;

export function dropInvalid(
  candidates: ScoredCandidate[],
  seedId: string,
): ScoredCandidate[] {
  return candidates.filter(
    (c) => c && c.artist && c.artist.id && c.artist.id !== seedId,
  );
}

export function filterByRange(
  candidates: ScoredCandidate[],
  range: ListenerRange,
): ScoredCandidate[] {
  return candidates.filter((c) => inRange(c.artist.audienceSize, range));
}

function inRange(size: number | null, range: ListenerRange): boolean {
  if (size === null) return false;
  return size >= range.min && size <= range.max;
}

/** 0–1 closeness to the center of the requested band. */
export function rangeFit(
  size: number,
  range: ListenerRange,
): number {
  if (range.max <= range.min) return 1;
  const center = (range.min + range.max) / 2;
  const halfWidth = (range.max - range.min) / 2;
  const distanceFromCenter = Math.abs(size - center) / halfWidth;
  return Math.max(0, 1 - distanceFromCenter);
}

/**
 * Ranking comparator — tiered, so priorities can never trade against each
 * other the way a single weighted sum allows (a 20-point similarity gap
 * must not be bought out by range fit):
 *
 *   1. Similarity score, strictly descending — the user asked for artists
 *      LIKE the seed first.
 *   2. Range fit — exact similarity ties go to the heart of the band.
 *   3. Data completeness — favor artists with artwork/genres at full ties.
 *   4. Stable id — deterministic output for identical inputs.
 */
export function rankCandidateComparator(
  a: ScoredCandidate,
  b: ScoredCandidate,
  range: ListenerRange,
): number {
  if (a.similarityScore !== b.similarityScore) {
    return b.similarityScore - a.similarityScore;
  }

  const fitA =
    a.artist.audienceSize !== null
      ? rangeFit(a.artist.audienceSize, range)
      : 0;
  const fitB =
    b.artist.audienceSize !== null
      ? rangeFit(b.artist.audienceSize, range)
      : 0;
  if (fitA !== fitB) return fitB - fitA;

  const compA = completenessOf(a.artist);
  const compB = completenessOf(b.artist);
  if (compA !== compB) return compB - compA;

  // Deterministic tie-break: alphabetical id, so equal scores never
  // flicker between requests.
  return a.artist.id.localeCompare(b.artist.id);
}

function completenessOf(artist: ScoredCandidate["artist"]): number {
  return (artist.imageUrl !== null ? 0.5 : 0) + (artist.genres.length > 0 ? 0.5 : 0);
}

export function rankCandidates(
  scored: ScoredCandidate[],
  range: ListenerRange,
): ScoredCandidate[] {
  return [...scored].sort((a, b) => rankCandidateComparator(a, b, range));
}

export interface ScoredCandidate {
  artist: Recommendation["artist"];
  similarityScore: number;
  match: number | null;
  viaArtist?: string;
  sharedGenres: string[];
}

export function buildRecommendations(
  scored: ScoredCandidate[],
  range: ListenerRange,
  count = RECOMMENDATION_COUNT,
): Recommendation[] {
  return rankCandidates(scored, range)
    .slice(0, count)
    .map((c, i) => ({
      artist: c.artist,
      similarityScore: c.similarityScore,
      matchType: matchTypeFor(c.similarityScore),
      match: c.match,
      viaArtist: c.viaArtist,
      sharedGenres: c.sharedGenres,
      rank: i + 1,
    }));
}

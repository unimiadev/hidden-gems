import type {
  Artist,
  DiscoveryResult,
  ListenerRange,
} from "@/lib/types";
import { SpotifyError } from "@/lib/spotify/client";
import { spotifyService } from "@/lib/spotify/service";
import {
  deezerService,
  type DeezerArtist,
} from "@/lib/bridge/deezer";
import { LastfmUnavailable, lastfmService } from "@/lib/bridge/lastfm";
import {
  getActiveBridge,
  getBridgeSourceInfo,
  type BridgeKind,
} from "@/lib/bridge/provider";
import { namesMatch, normalizeName } from "@/lib/bridge/crossmatch";
import { genreOverlap } from "./similarity";
import { displayTags, specificSharedTags } from "./tags";
import {
  RECOMMENDATION_COUNT,
  buildRecommendations,
  type ScoredCandidate,
} from "./rank";

/**
 * ArtistDiscoveryService — orchestrates one discovery run.
 *
 * Spotify no longer exposes genres/popularity/followers to new apps, so
 * the pipeline is bridge-first:
 *
 *   1. Validate the seed on Spotify (identity: id, name, artwork, link).
 *   2. Resolve the seed on the active bridge by name
 *      (Last.fm when LASTFM_API_KEY is set, Deezer otherwise).
 *   3. Crawl the scene graph DOWNWARD: expand the seed, then keep
 *      expanding in-band and just-above-ceiling acts, so genuinely small
 *      artists enter the pool instead of only the seed's famous peers.
 *   4. Cross-match bridge names back to Spotify catalog entries
 *      (conservative matching; unmatched candidates are dropped).
 *   5. Filter to the requested audience band; score similarity
 *      transparently; rank; return up to exactly 5.
 *
 * Every failure maps to a typed ProblemCode — raw upstream errors never
 * cross this boundary.
 */

const MAX_GRAPH_EXPANSIONS = 8;
const MAX_INFO_CALLS = 140;
const EARLY_EXIT_IN_BAND = 15;
const FIRST_HOP_LIMIT = 60;
const HOP_LIMIT = 20;
const LASTFM_INFO_CHUNK = 5;
const DEEZER_GENRE_TARGETS = 10;
/** Spotify identity lookups per dig — the rate-limit budget. */
const CROSSMATCH_LIMIT = 12;

export interface BridgeCandidate {
  viaArtist?: string;
  name: string;
  /** Bridge audience metric: nb_fan (Deezer) or listeners (Last.fm). */
  size: number | null;
  /** Last.fm similarity match, 0–100, when the bridge provides one. */
  match: number | null;
  /** Id on the bridge (Deezer id / Last.fm corrected name). */
  bridgeId: string;
  /** Genre tags, when the bridge provides them (Last.fm getInfo). */
  genres: string[];
}

/**
 * Frontier choice for the downward crawl. In-band acts are expanded first
 * (their neighborhoods are full of in-band acts), then acts just above
 * the ceiling (their neighbors include smaller ones), then below-band
 * acts last (their neighborhoods sink further away from the band).
 * Exported pure for unit testing.
 */
export function pickFrontier<T extends { name: string; size: number | null }>(
  pool: T[],
  visited: Set<string>,
  range: ListenerRange,
): T | null {
  let best: T | null = null;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const candidate of pool) {
    if (visited.has(normalizeName(candidate.name))) continue;
    const size = candidate.size;
    let score: number;
    if (size === null) {
      score = Number.MAX_SAFE_INTEGER - 1; // unknown size: last resort
    } else if (size >= range.min && size <= range.max) {
      score = 0; // in-band: goldmine neighborhood
    } else if (size > range.max) {
      score = size - range.max; // just above ceiling: best hunting ground
    } else {
      score = (range.min - size) * 4 + (range.max - range.min);
    }
    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best;
}

/**
 * Budgeted downward crawl over a bridge's scene graph. `expand` returns
 * the neighbors of one bridge artist; enrichment happens inside it.
 * Stops early once enough in-band acts are pooled.
 */
async function crawlSceneGraph(opts: {
  seedBridgeId: string;
  seedName: string;
  seedSize: number | null;
  range: ListenerRange;
  expand: (
    bridgeId: string,
    limit: number,
    includeMatch?: boolean,
  ) => Promise<BridgeCandidate[]>;
  firstHopLimit: number;
  hopLimit: number;
}): Promise<BridgeCandidate[]> {
  const { range } = opts;
  const byKey = new Map<string, BridgeCandidate>();
  const visited = new Set<string>();
  let inBandCount = 0;
  let expansions = 0;

  const addAll = (candidates: BridgeCandidate[], viaArtist?: string) => {
    for (const c of candidates) {
      const key = normalizeName(c.name);
      if (!key || key === normalizeName(opts.seedName)) continue;
      if (byKey.has(key)) continue;
      byKey.set(key, { ...c, viaArtist });
      if (c.size !== null && c.size >= range.min && c.size <= range.max) {
        inBandCount++;
      }
    }
  };

  const frontierPool: BridgeCandidate[] = [];
  const firstHop = await opts.expand(opts.seedBridgeId, opts.firstHopLimit, true);
  addAll(firstHop);
  visited.add(normalizeName(opts.seedName));
  frontierPool.push(...firstHop);

  while (
    expansions < MAX_GRAPH_EXPANSIONS &&
    inBandCount < EARLY_EXIT_IN_BAND
  ) {
    const next = pickFrontier(frontierPool, visited, range);
    if (!next) break;
    visited.add(normalizeName(next.name));
    expansions++;
    const hop = await opts.expand(next.bridgeId, opts.hopLimit);
    addAll(hop, next.name);
    frontierPool.push(...hop);
  }

  return [...byKey.values()];
}

/** Resolve the seed on the bridge; returns bridge id + size (+ genres on Last.fm). */
async function resolveSeedOnBridge(
  seedName: string,
  bridge: BridgeKind,
): Promise<{ bridgeId: string | null; size: number | null; genres: string[] }> {
  if (bridge === "lastfm") {
    const info = await lastfmService.getArtistInfo(seedName);
    if (!info) return { bridgeId: null, size: null, genres: [] };
    return { bridgeId: info.name, size: info.listeners, genres: info.genres };
  }
  const dz = await deezerService.searchArtist(seedName);
  if (!dz) return { bridgeId: null, size: null, genres: [] };
  return { bridgeId: dz.id, size: dz.nb_fan, genres: [] };
}

function toLastfmCandidates(
  names: Array<{ name: string; match: number | null }>,
  infos: Map<string, Awaited<ReturnType<typeof lastfmService.getArtistInfo>>>,
): BridgeCandidate[] {
  const out: BridgeCandidate[] = [];
  for (const { name, match } of names) {
    const info = infos.get(normalizeName(name));
    if (!info) continue;
    out.push({
      name: info.name,
      size: info.listeners,
      match,
      bridgeId: info.name,
      genres: info.genres,
    });
  }
  return out;
}

async function expandLastfm(
  bridgeId: string,
  limit: number,
  budget: { infoCalls: number },
  includeMatch: boolean,
): Promise<BridgeCandidate[]> {
  const similar = await lastfmService.getSimilarArtists(bridgeId, limit);
  if (!similar) return [];
  const wanted = similar.slice(0, limit);
  const infos = new Map();
  for (let i = 0; i < wanted.length && budget.infoCalls < MAX_INFO_CALLS; i += LASTFM_INFO_CHUNK) {
    const chunk = wanted.slice(i, i + LASTFM_INFO_CHUNK);
    // Last.fm fair-use is 5 req/s; chunks stay inside it naturally.
    const results = await Promise.all(
      chunk.map((c) => lastfmService.getArtistInfo(c.name)),
    );
    results.forEach((info) => {
      budget.infoCalls++;
      if (info) infos.set(normalizeName(info.name), info);
    });
  }
  return toLastfmCandidates(wanted, infos).map((c) => ({
    ...c,
    // Match scores from getSimilar are relative to the EXPANDED artist —
    // only the seed's own neighbors may present them as seed matches.
    match: includeMatch
      ? (wanted.find(
          (w) => normalizeName(w.name) === normalizeName(c.name),
        )?.match ?? null)
      : null,
  }));
}

async function expandDeezer(bridgeId: string, limit: number): Promise<BridgeCandidate[]> {
  const related = await deezerService.getRelatedArtists(bridgeId);
  return related.slice(0, limit).map((a: DeezerArtist) => ({
    name: a.name,
    size: a.nb_fan,
    match: null,
    bridgeId: a.id,
    genres: [],
  }));
}

/** Cross-match bridge names to Spotify entries; unmatched names are dropped. */
async function matchToSpotify(
  candidates: BridgeCandidate[],
): Promise<Array<{ bridge: BridgeCandidate; spotify: Artist }>> {
  const matched: Array<{ bridge: BridgeCandidate; spotify: Artist }> = [];
  for (const candidate of candidates) {
    const page = await spotifyService.searchArtists(candidate.name, 5);
    const hit = page.artists.find((a) => namesMatch(a, candidate.name));
    if (hit) {
      matched.push({ bridge: candidate, spotify: hit });
    }
  }
  return matched;
}

export async function discoverUndergroundArtists(input: {
  seedArtistId: string;
  range: ListenerRange;
}): Promise<DiscoveryResult> {
  // ---- 1. Seed identity on Spotify --------------------------------------
  const seedSpotify = await spotifyService.getArtist(input.seedArtistId);
  if (!seedSpotify) {
    throw new SpotifyError("INVALID_ARTIST", "Seed artist not found");
  }

  const run = async (bridge: BridgeKind) => {
    try {
      return await discoverOnBridge(seedSpotify, input, bridge);
    } catch (err) {
      if (err instanceof SpotifyError && err.code === "NO_RESULTS") {
        err.details = { ...err.details, source: getBridgeSourceInfo(bridge) };
      }
      throw err;
    }
  };
  try {
    return await run(getActiveBridge());
  } catch (err) {
    if (!(err instanceof LastfmUnavailable)) throw err;
    return run("deezer");
  }
}

async function discoverOnBridge(
  seedSpotify: NonNullable<Awaited<ReturnType<typeof spotifyService.getArtist>>>,
  input: { range: ListenerRange },
  bridge: BridgeKind,
): Promise<DiscoveryResult> {
  const source = getBridgeSourceInfo(bridge);

  // ---- 2. Seed on the bridge --------------------------------------------
  const seedBridge = await resolveSeedOnBridge(seedSpotify.name, bridge);
  if (seedBridge.bridgeId === null) {
    throw new SpotifyError(
      "NO_RESULTS",
      `Seed artist not found on ${bridge === "lastfm" ? "Last.fm" : "Deezer"}`,
    );
  }

  // ---- 3. Downward scene-graph crawl -------------------------------------
  const budget = { infoCalls: 0 };
  const expand = (
    id: string,
    limit: number,
    includeMatch = false,
  ): Promise<BridgeCandidate[]> =>
    bridge === "lastfm"
      ? expandLastfm(id, limit, budget, includeMatch)
      : expandDeezer(id, limit);

  const bridgeCandidates = await crawlSceneGraph({
    seedBridgeId: seedBridge.bridgeId,
    seedName: seedSpotify.name,
    seedSize: seedBridge.size,
    range: input.range,
    expand,
    firstHopLimit: FIRST_HOP_LIMIT,
    hopLimit: HOP_LIMIT,
  });

  if (bridgeCandidates.length === 0) {
    throw new SpotifyError("NO_RESULTS", "Scene graph came back empty");
  }

  // ---- 4. Band-filter on bridge sizes + preliminary score ----------------
  // Spotify calls are the scarce resource (dev-mode rate limits), so the
  // band filter runs on bridge data BEFORE any cross-matching. Only a
  // shortlist is enriched with Spotify identity.
  const seedKey = normalizeName(seedSpotify.name);
  const inBandBridge = bridgeCandidates.filter(
    (c) =>
      normalizeName(c.name) !== seedKey &&
      c.size !== null &&
      c.size >= input.range.min &&
      c.size <= input.range.max,
  );

  if (inBandBridge.length === 0) {
    // Dead ends become guidance: report the size span the scene graph
    // actually offered, so the UI can suggest a band that isn't empty.
    const sizes = bridgeCandidates
      .map((c) => c.size)
      .filter((s): s is number => s !== null)
      .sort((a, b) => a - b);
    const err = new SpotifyError(
      "NO_RESULTS",
      "No artists found inside the requested audience band",
    );
    err.details = {
      poolRange:
        sizes.length > 0
          ? { min: sizes[0], max: sizes[sizes.length - 1] }
          : null,
      seedSize: seedBridge.size,
      poolCount: sizes.length,
    };
    throw err;
  }

  const preliminaryScore = (c: BridgeCandidate): number => {
    const cohesion =
      seedBridge.size !== null && c.size !== null
        ? Math.max(
            0,
            1 -
              Math.abs(
                Math.log10(Math.max(seedBridge.size, 1)) -
                  Math.log10(Math.max(c.size, 1)),
              ) /
                2,
          )
        : 0.5;
    if (bridge === "lastfm") {
      // Real match for seed neighbors; honest proximity heuristic for
      // deeper hops — capped below typical first-hop matches.
      return c.match ?? Math.round(40 + 25 * cohesion);
    }
    // Deezer: graph membership + fan-count cohesion (genres join later).
    return Math.round(55 + 25 * cohesion);
  };

  const shortlist = [...inBandBridge]
    .sort(
      (a, b) =>
        preliminaryScore(b) - preliminaryScore(a) ||
        a.name.localeCompare(b.name),
    )
    .slice(0, CROSSMATCH_LIMIT);

  // ---- 5. Cross-match the shortlist to Spotify ---------------------------
  const matched = await matchToSpotify(shortlist);
  if (matched.length === 0) {
    throw new SpotifyError(
      "NO_RESULTS",
      "Scene acts could not be matched to Spotify catalog entries",
    );
  }

  // ---- 6. Genres ----------------------------------------------------------
  // Last.fm tags arrived with getInfo. On Deezer, genres come from albums
  // — fetched for the seed and the matched candidates only, to keep
  // keyless call volume polite. Candidates without genres simply don't
  // earn the genre part of the score (never a fabricated boost).
  let seedGenres = seedBridge.genres;
  if (bridge === "deezer") {
    seedGenres = await deezerService.getArtistGenres(seedBridge.bridgeId);
  }

  const genreLists = new Map<string, string[]>();
  if (bridge === "deezer") {
    await Promise.all(
      matched.slice(0, DEEZER_GENRE_TARGETS).map(async ({ bridge: c }) => {
        const genres = await deezerService.getArtistGenres(c.bridgeId);
        if (genres.length > 0) genreLists.set(c.name, genres);
      }),
    );
  }

  // ---- 7. Final score + rank ----------------------------------------------
  const scored: ScoredCandidate[] = matched.map(({ bridge: c, spotify }) => {
    // Last.fm tags travel with the candidate; Deezer genres were fetched
    // above for the matched set.
    const candTags =
      c.genres.length > 0 ? c.genres : (genreLists.get(c.name) ?? []);
    const shared = specificSharedTags(seedGenres, candTags);
    const candGenres = displayTags(candTags);

    // 0–1 audience-size cohesion, shared by both scoring modes.
    const cohesion =
      seedBridge.size !== null && c.size !== null
        ? Math.max(
            0,
            1 -
              Math.abs(
                Math.log10(Math.max(seedBridge.size, 1)) -
                  Math.log10(Math.max(c.size, 1)),
              ) /
                2,
          )
        : 0.5;

    let score: number;
    if (bridge === "lastfm") {
      if (c.match !== null) {
        // Real similarity signal from Last.fm's graph (seed's neighbors).
        score = c.match;
      } else {
        // Deeper-hop act: no seed-relative match exists, so the score is
        // an honest graph-proximity heuristic (distance-2 membership plus
        // audience cohesion), capped below first-hop matches' typical
        // range so it never outranks a real match.
        score = Math.round(40 + 25 * cohesion);
      }
    } else {
      // Transparent composite: graph membership (55) + fan-count cohesion
      // (up to 25) + specific-genre overlap (up to 20). Membership alone
      // can never reach 100 — no fabricated certainty.
      const { overlap } = genreOverlap(seedGenres, candTags);
      score = Math.min(
        95,
        Math.round(55 + 25 * cohesion + 20 * overlap),
      );
    }

    const artist: Artist = {
      id: spotify.id,
      name: spotify.name,
      imageUrl: spotify.imageUrl,
      genres: candGenres,
      audienceSize: c.size,
      spotifyUrl: spotify.spotifyUrl,
    };

    return {
      artist,
      similarityScore: Math.min(100, Math.max(0, score)),
      match: c.match,
      sharedGenres: shared,
      viaArtist: c.viaArtist,
    };
  });

  const seedArtist: Artist = {
    ...seedSpotify,
    genres: displayTags(seedGenres),
    audienceSize: seedBridge.size,
  };

  return {
    seed: seedArtist,
    source,
    recommendations: buildRecommendations(
      scored,
      input.range,
      RECOMMENDATION_COUNT,
    ),
  };
}

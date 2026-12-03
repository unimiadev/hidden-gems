import { discoverUndergroundArtists } from "@/lib/discovery/pipeline";
import { SpotifyError } from "@/lib/spotify/client";
import { jsonError, problemResponse } from "@/lib/api/problems";
import type { ListenerRange } from "@/lib/types";
import {
  FIXTURE_CANDIDATES,
  FIXTURE_SEED,
} from "@/lib/fixtures";
import { genreOverlap, sceneCohesion } from "@/lib/discovery/similarity";
import { getBridgeSourceInfo } from "@/lib/bridge/provider";
import {
  buildRecommendations,
  dropInvalid,
  filterByRange,
} from "@/lib/discovery/rank";

export const dynamic = "force-dynamic";
// The downward scene-graph crawl (Last.fm enrichment + Spotify
// cross-matching) can legitimately run long on cold caches. Vercel Hobby
// allows up to 60s per invocation.
export const maxDuration = 60;

const MIN_LISTENERS_FLOOR = 100;
const MAX_LISTENERS_CEILING = 50_000_000;

interface DiscoverPayload {
  seedArtistId?: unknown;
  range?: {
    min?: unknown;
    max?: unknown;
  };
}

function parseRange(raw: DiscoverPayload["range"]): ListenerRange | null {
  const min = raw?.min;
  const max = raw?.max;
  if (
    typeof min !== "number" ||
    typeof max !== "number" ||
    !Number.isFinite(min) ||
    !Number.isFinite(max)
  ) {
    return null;
  }
  const rMin = Math.round(min);
  const rMax = Math.round(max);
  if (
    rMin < MIN_LISTENERS_FLOOR ||
    rMax > MAX_LISTENERS_CEILING ||
    rMin >= rMax
  ) {
    return null;
  }
  return { min: rMin, max: rMax };
}

/**
 * POST /api/discover — run the discovery pipeline for a seed artist and
 * listener band. Returns `{ seed, recommendations }`, or
 * `{ seed, recommendations: [], empty: true }` when the band is simply
 * empty (a valid outcome, not an error).
 */
export async function POST(request: Request): Promise<Response> {
  let payload: DiscoverPayload;
  try {
    payload = (await request.json()) as DiscoverPayload;
  } catch {
    return jsonError(400, {
      error: { code: "BAD_REQUEST", message: "Body must be JSON" },
    });
  }

  const seedArtistId =
    typeof payload.seedArtistId === "string" ? payload.seedArtistId : "";
  const range = parseRange(payload.range);

  if (!seedArtistId || !/^[0-9A-Za-z]{22}$/.test(seedArtistId)) {
    return jsonError(400, {
      error: { code: "BAD_REQUEST", message: "Invalid artist id" },
    });
  }
  if (!range) {
    return jsonError(400, {
      error: { code: "BAD_REQUEST", message: "Invalid listener range" },
    });
  }

  // Local visual-QA switch (HG_FIXTURES=1) — never active by default.
  // Runs the REAL ranking pipeline over fixture artists, honoring the
  // requested seed so QA captures match real usage.
  if (process.env.HG_FIXTURES === "1") {
    const source = getBridgeSourceInfo();
    const pool = [FIXTURE_SEED, ...FIXTURE_CANDIDATES];
    const seed = pool.find((a) => a.id === seedArtistId) ?? FIXTURE_SEED;
    const scored = pool.map((candidate) => {
      const { overlap, shared } = genreOverlap(seed.genres, candidate.genres);
      const cohesion = sceneCohesion(seed.audienceSize, candidate.audienceSize);
      const score = Math.min(
        95,
        Math.round(55 + 25 * cohesion + 20 * overlap),
      );
      return {
        artist: {
          id: candidate.id,
          name: candidate.name,
          imageUrl: null,
          genres: candidate.genres,
          audienceSize: candidate.audienceSize,
          spotifyUrl: candidate.spotifyUrl,
        },
        similarityScore: score,
        match: null,
        sharedGenres: shared,
      };
    });
    const inBand = filterByRange(
      dropInvalid(scored, seed.id),
      range,
    );
    const seedClean = {
      id: seed.id,
      name: seed.name,
      imageUrl: seed.imageUrl,
      genres: seed.genres,
      audienceSize: seed.audienceSize,
      spotifyUrl: seed.spotifyUrl,
    };
    return Response.json({
      seed: seedClean,
      source,
      recommendations: buildRecommendations(inBand, range),
    });
  }

  try {
    const result = await discoverUndergroundArtists({
      seedArtistId,
      range,
    });
    return Response.json(result);
  } catch (err: unknown) {
    if (
      err instanceof SpotifyError &&
      err.code === "NO_RESULTS"
    ) {
      // An empty dig is a valid answer; the UI shows the widening CTA —
      // with the scene's actual size span when the crawl observed one.
      const details = (err.details ?? {}) as {
        poolRange?: { min: number; max: number } | null;
        seedSize?: number | null;
        poolCount?: number;
        source?: ReturnType<typeof getBridgeSourceInfo>;
      };
      const source = details.source ?? getBridgeSourceInfo();
      try {
        const seed = await import("@/lib/spotify/service").then((m) =>
          m.spotifyService.getArtist(seedArtistId),
        );
        return Response.json({
          seed: seed ? { ...seed, audienceSize: null, genres: [] } : null,
          source,
          recommendations: [],
          empty: true,
          poolRange: details.poolRange ?? null,
          seedSize: details.seedSize ?? null,
          poolCount: details.poolCount ?? 0,
        });
      } catch {
        return Response.json({
          seed: null,
          source,
          recommendations: [],
          empty: true,
          poolRange: details.poolRange ?? null,
          seedSize: details.seedSize ?? null,
          poolCount: details.poolCount ?? 0,
        });
      }
    }
    const { status, body } = problemResponse(err);
    return jsonError(status, body);
  }
}

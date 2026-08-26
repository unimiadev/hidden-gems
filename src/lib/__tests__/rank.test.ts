import { describe, expect, it } from "vitest";
import {
  RECOMMENDATION_COUNT,
  buildRecommendations,
  dropInvalid,
  filterByRange,
  rankCandidateComparator,
  rankCandidates,
  rangeFit,
} from "@/lib/discovery/rank";
import type { ScoredCandidate } from "@/lib/discovery/rank";

function candidate(
  id: string,
  overrides: Partial<ScoredCandidate> = {},
): ScoredCandidate {
  return {
    artist: {
      id,
      name: `Artist ${id}`,
      imageUrl: null,
      genres: ["indie rock"],
      audienceSize: 25_000,
      spotifyUrl: `https://open.spotify.com/artist/${id}`,
    },
    similarityScore: 70,
    match: null,
    sharedGenres: ["indie rock"],
    ...overrides,
  };
}

const RANGE = { min: 10_000, max: 50_000 };

describe("dropInvalid", () => {
  it("removes the seed itself", () => {
    const list = [candidate("seed"), candidate("other")];
    expect(dropInvalid(list, "seed")).toHaveLength(1);
    expect(dropInvalid(list, "seed")[0].artist.id).toBe("other");
  });
});

describe("filterByRange", () => {
  it("keeps only artists inside the band (bounds inclusive)", () => {
    const list = [
      candidate("a", { artist: { ...candidate("a").artist, audienceSize: 5_000 } }),
      candidate("b"),
      candidate("c", { artist: { ...candidate("c").artist, audienceSize: 50_000 } }),
      candidate("d", { artist: { ...candidate("d").artist, audienceSize: null } }),
    ];
    const kept = filterByRange(list, RANGE);
    expect(kept.map((c) => c.artist.id)).toEqual(["b", "c"]);
  });

  it("drops artists with unknown listener counts", () => {
    expect(filterByRange([candidate("x", {
      artist: { ...candidate("x").artist, audienceSize: null },
    })], RANGE)).toHaveLength(0);
  });
});

describe("rangeFit", () => {
  it("peaks at the center of the band", () => {
    expect(rangeFit(30_000, RANGE)).toBeCloseTo(1);
    expect(rangeFit(10_000, RANGE)).toBe(0);
    expect(rangeFit(50_000, RANGE)).toBe(0);
  });
});

describe("rankCandidates", () => {
  it("orders by similarity first", () => {
    const ranked = rankCandidates(
      [
        candidate("low", { similarityScore: 40 }),
        candidate("high", { similarityScore: 90 }),
        candidate("mid", { similarityScore: 60 }),
      ],
      RANGE,
    );
    expect(ranked.map((c) => c.artist.id)).toEqual(["high", "mid", "low"]);
  });

  it("never lets range fit buy out a real similarity gap", () => {
    // 59% similarity near the band edge must outrank 39% at band center —
    // similarity is priority one, range fit only breaks near-ties.
    const edge = candidate("edge", {
      similarityScore: 59,
      artist: { ...candidate("edge").artist, audienceSize: 47_000 },
    });
    const center = candidate("center", {
      similarityScore: 39,
      artist: { ...candidate("center").artist, audienceSize: 30_000 },
    });
    const ranked = rankCandidates([center, edge], RANGE);
    expect(ranked[0].artist.id).toBe("edge");
  });

  it("breaks exact similarity ties toward the heart of the band", () => {
    const edge = candidate("edge", {
      similarityScore: 70,
      artist: { ...candidate("edge").artist, audienceSize: 11_000 },
    });
    const center = candidate("center", {
      similarityScore: 70,
      artist: { ...candidate("center").artist, audienceSize: 30_000 },
    });
    const ranked = rankCandidates([edge, center], RANGE);
    expect(ranked[0].artist.id).toBe("center");
  });

  it("prefers complete records over incomplete ones at full ties", () => {
    const bare = candidate("bare", {
      artist: { ...candidate("bare").artist, imageUrl: null },
    });
    const full = candidate("full", {
      similarityScore: 70,
      artist: { ...candidate("full").artist, imageUrl: "https://i.scdn.co/x.jpg" },
    });
    bare.similarityScore = 70;
    const order = rankCandidates([bare, full], RANGE);
    expect(order[0].artist.id).toBe("full");
  });

  it("exposes a comparator consistent with rankCandidates", () => {
    const a = candidate("a", { similarityScore: 80 });
    const b = candidate("b", { similarityScore: 60 });
    expect(rankCandidateComparator(a, b, RANGE)).toBeLessThan(0);
    expect(rankCandidateComparator(b, a, RANGE)).toBeGreaterThan(0);
  });

  it("is deterministic on ties", () => {
    const a = candidate("aaa");
    const b = candidate("bbb");
    const once = rankCandidates([b, a], RANGE);
    const twice = rankCandidates([a, b], RANGE);
    expect(once[0].artist.id).toBe(twice[0].artist.id);
  });
});

describe("buildRecommendations", () => {
  it("returns at most five ranked recommendations with sequential ranks", () => {
    const pool = Array.from({ length: 12 }, (_, i) =>
      candidate(`id${i}`, { similarityScore: 100 - i * 3 }),
    );
    const recs = buildRecommendations(pool, RANGE);
    expect(recs).toHaveLength(RECOMMENDATION_COUNT);
    expect(recs.map((r) => r.rank)).toEqual([1, 2, 3, 4, 5]);
  });

  it("returns fewer than five when the pool is thin — never pads", () => {
    const recs = buildRecommendations([candidate("only")], RANGE);
    expect(recs).toHaveLength(1);
  });

  it("assigns match types from the transparent score bands", () => {
    const recs = buildRecommendations(
      [
        candidate("weak", { similarityScore: 30 }),
        candidate("strong", { similarityScore: 92 }),
      ],
      RANGE,
    );
    const byId = new Map(recs.map((r) => [r.artist.id, r]));
    expect(byId.get("weak")?.matchType).toBe("discovery-match");
    expect(byId.get("strong")?.matchType).toBe("strong-match");
  });
});

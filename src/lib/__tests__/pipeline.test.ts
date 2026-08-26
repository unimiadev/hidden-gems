import { describe, expect, it } from "vitest";
import { SpotifyError } from "@/lib/spotify/client";
import { problemResponse } from "@/lib/api/problems";
import { buildExplanation, pickVariant } from "@/lib/discovery/explain";
import {
  displayTags,
  isGenericTag,
  specificSharedTags,
} from "@/lib/discovery/tags";
import { pickFrontier } from "@/lib/discovery/pipeline";

describe("tag specificity", () => {
  it("marks geography, umbrella genres, and noise as generic", () => {
    expect(isGenericTag("brazil")).toBe(true);
    expect(isGenericTag("mpb")).toBe(true);
    expect(isGenericTag("Rock")).toBe(true);
    expect(isGenericTag("seen live")).toBe(true);
    expect(isGenericTag("90s")).toBe(true);
  });

  it("keeps scene descriptors as specific", () => {
    expect(isGenericTag("post-punk revival")).toBe(false);
    expect(isGenericTag("shoegaze")).toBe(false);
    expect(isGenericTag("tropicalia")).toBe(false);
    expect(isGenericTag("noise pop")).toBe(false);
  });

  it("claims only specific shared tags", () => {
    const shared = specificSharedTags(
      ["brazil", "mpb", "post-punk revival", "jangle pop"],
      ["Brazil", "MPB", "post-punk revival", "dream pop"],
    );
    expect(shared).toEqual(["post-punk revival"]);
  });

  it("returns empty when only generic tags overlap", () => {
    expect(specificSharedTags(["brazil", "mpb"], ["brazil", "indie"])).toEqual([]);
  });

  it("display falls back to raw generic tags only when nothing specific exists", () => {
    expect(displayTags(["brazil", "mpb"])).toEqual(["brazil", "mpb"]);
    expect(displayTags(["brazil", "mpb", "samba"])).toEqual(["samba"]);
  });

  it("display prefers specific tags and dedupes", () => {
    expect(displayTags(["indie", "shoegaze", "shoegaze", "noise pop"])).toEqual([
      "shoegaze",
      "noise pop",
    ]);
  });
});

const base = {
  bridge: "lastfm" as const,
  sharedTags: [] as string[],
  size: 30_000,
  seedSize: 7_000_000,
  match: 45 as number | null,
};

/** Render every template variant for a signal set. */
function allVariants(s: Omit<Parameters<typeof buildExplanation>[0], "artistName">) {
  return ["V1", "V2", "V3", "V4"].map((artistName) =>
    buildExplanation({ ...s, artistName }),
  );
}

describe("buildExplanation", () => {
  it("every variant cites the match and the seed, never generic tags", () => {
    const texts = allVariants({
      ...base,
      seedName: "Arctic Monkeys",
      sharedTags: [],
    });
    for (const text of texts) {
      expect(text).toContain("45%");
      expect(text).toContain("Arctic Monkeys");
      expect(text).not.toMatch(/tagged/i);
    }
  });

  it("at least one variant cites specific shared tags", () => {
    const texts = allVariants({
      ...base,
      seedName: "Seeded",
      sharedTags: ["post-punk revival", "jangle pop"],
    });
    expect(texts.some((t) => t.includes("post-punk revival"))).toBe(true);
  });

  it("at least one variant notes a much smaller audience honestly", () => {
    const texts = allVariants({
      ...base,
      seedName: "Seeded",
      size: 25_000,
    });
    expect(texts.some((t) => t.includes("fraction of the size"))).toBe(true);
  });

  it("handles null match and null sizes without inventing claims", () => {
    const texts = allVariants({
      ...base,
      seedName: "Seeded",
      match: null,
      size: null,
      seedSize: null,
    });
    for (const text of texts) {
      expect(text).not.toContain("null");
      expect(text).not.toContain("NaN");
      expect(text.length).toBeGreaterThan(0);
    }
  });

  it("varies across a bill without inventing different facts", () => {
    const texts = ["Alpha", "Bravo", "Charlie", "Delta", "Echo"].map(
      (artistName) =>
        buildExplanation({
          ...base,
          seedName: "Seeded",
          artistName,
          match: 40,
        }),
    );
    expect(new Set(texts).size).toBeGreaterThan(1);
    for (const text of texts) {
      expect(text).toContain("Seeded");
    }
  });

  it("is deterministic for the same pair", () => {
    const a = buildExplanation({
      ...base,
      seedName: "Seeded",
      artistName: "Other",
    });
    const b = buildExplanation({
      ...base,
      seedName: "Seeded",
      artistName: "Other",
    });
    expect(a).toBe(b);
  });

  it("uses Deezer vocabulary on the Deezer bridge", () => {
    const texts = allVariants({
      ...base,
      bridge: "deezer",
      seedName: "Seeded",
      match: null,
    });
    for (const text of texts) {
      expect(text).toContain("fans");
      expect(text).not.toContain("Last.fm");
      expect(text).not.toContain("listeners");
    }
  });
});

describe("pickVariant", () => {
  it("stays inside bounds and is stable", () => {
    const v1 = pickVariant("a", "b", 4);
    expect(v1).toBeGreaterThanOrEqual(0);
    expect(v1).toBeLessThan(4);
    expect(pickVariant("a", "b", 4)).toBe(v1);
  });
});

describe("pickFrontier (downward crawl)", () => {
  const range = { min: 1_000, max: 10_000 };
  const pool = (entries: Array<[string, number | null]>) =>
    entries.map(([name, size]) => ({ name, size }));

  it("expands in-band acts first", () => {
    const next = pickFrontier(
      pool([
        ["huge", 5_000_000],
        ["above", 40_000],
        ["inside", 5_000],
      ]),
      new Set(),
      range,
    );
    expect(next?.name).toBe("inside");
  });

  it("then prefers acts just above the ceiling", () => {
    const next = pickFrontier(
      pool([
        ["huge", 5_000_000],
        ["near", 12_000],
        ["far", 900_000],
      ]),
      new Set(),
      range,
    );
    expect(next?.name).toBe("near");
  });

  it("skips visited acts and nulls out when exhausted", () => {
    const visited = new Set(["near", "huge", "far"]);
    expect(pickFrontier(pool([["near", 12_000], ["huge", 5_000_000]]), visited, range)).toBeNull();
  });
});

describe("problemResponse", () => {
  it("maps typed Spotify errors to stable codes and statuses", () => {
    expect(problemResponse(new SpotifyError("RATE_LIMITED", "x")).status).toBe(429);
    expect(problemResponse(new SpotifyError("CONFIG_MISSING", "x")).status).toBe(503);
    expect(problemResponse(new SpotifyError("INVALID_ARTIST", "x")).status).toBe(404);
    expect(problemResponse(new SpotifyError("SPOTIFY_DOWN", "x")).status).toBe(502);
  });

  it("never leaks unknown throwables as raw messages", () => {
    const res = problemResponse(new Error("secret internal detail"));
    expect(res.body.error.message).toBe("Unexpected discovery failure");
    expect(JSON.stringify(res)).not.toContain("secret internal detail");
  });
});

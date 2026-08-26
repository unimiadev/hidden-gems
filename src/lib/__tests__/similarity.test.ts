import { describe, expect, it } from "vitest";
import {
  genreOverlap,
  matchTypeFor,
  normalizeGenres,
  sceneCohesion,
} from "@/lib/discovery/similarity";
import { namesMatch, normalizeName } from "@/lib/bridge/crossmatch";

describe("normalizeGenres", () => {
  it("lowercases and dedupes", () => {
    expect(normalizeGenres(["Indie Rock", "indie rock", " Garage "])).toEqual([
      "indie rock",
      "garage",
    ]);
  });
});

describe("genreOverlap", () => {
  it("computes Jaccard overlap with shared tags", () => {
    const { overlap, shared } = genreOverlap(
      ["indie rock", "garage rock"],
      ["indie rock", "post-punk"],
    );
    expect(shared).toEqual(["indie rock"]);
    expect(overlap).toBeCloseTo(1 / 3);
  });

  it("returns zero when both artists are untagged (never NaN)", () => {
    const { overlap } = genreOverlap([], []);
    expect(overlap).toBe(0);
  });
});

describe("sceneCohesion", () => {
  it("is 1 for identical audience sizes", () => {
    expect(sceneCohesion(40_000, 40_000)).toBe(1);
  });

  it("degrades to a floor without data instead of failing", () => {
    expect(sceneCohesion(null, null)).toBe(0.5);
  });

  it("decays with magnitude distance, flooring at two decades", () => {
    expect(sceneCohesion(40_000, 45_000)).toBeGreaterThan(
      sceneCohesion(1_000, 90_000),
    );
    expect(sceneCohesion(100, 10_000_000)).toBe(0);
  });
});

describe("matchTypeFor", () => {
  it("maps score bands to honest labels", () => {
    expect(matchTypeFor(90)).toBe("strong-match");
    expect(matchTypeFor(72)).toBe("very-similar");
    expect(matchTypeFor(60)).toBe("similar");
    expect(matchTypeFor(20)).toBe("discovery-match");
  });
});

describe("crossmatch", () => {
  it("normalizes case, diacritics, ampersands, and articles", () => {
    expect(normalizeName("The Déftones & Sons")).toBe("deftones and sons");
  });

  it("accepts exact normalized matches", () => {
    expect(namesMatch({ name: "The Reytons" }, "reytons")).toBe(true);
    expect(namesMatch({ name: "Björk" }, "bjork")).toBe(true);
    expect(namesMatch({ name: "Sigur Rós" }, "sigur ros")).toBe(true);
  });

  it("rejects featuring variants — conservative by design", () => {
    // A wrong match ships the wrong artwork/link; a missed match only
    // shrinks the pool. Containment is therefore never accepted.
    expect(namesMatch({ name: "Moses Sumney" }, "Moses Sumney & Others")).toBe(
      false,
    );
  });

  it("rejects different artists", () => {
    expect(namesMatch({ name: "The Reytons" }, "The Reyltons")).toBe(false);
    expect(namesMatch({ name: "Alt-J" }, "Alt-J & Band")).toBe(false);
  });
});

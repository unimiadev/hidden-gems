/**
 * Local visual-QA fixtures.
 *
 * NEVER used unless HG_FIXTURES=1 is explicitly set in the environment
 * (see README). Production behavior with default env is 100% real Spotify
 * data. These fixtures exist so the UI can be screenshot-tested without
 * burning API quota or requiring credentials, and so the ranking pipeline
 * can be exercised end-to-end offline.
 */

import type { Artist } from "@/lib/types";

export interface FixtureArtist extends Artist {
  popularity: number;
}

/** Spotify-shaped 22-char ids so route validation accepts them. */
const SEED_ID = "fixtureseedartist00000"; // 22 chars
const candId = (n: number) => `fixturecand${String(n).padStart(11, "0")}`;

export const FIXTURE_SEED: FixtureArtist = {
  id: SEED_ID,
  name: "The Northern Loom",
  imageUrl: null,
  genres: ["indie rock", "post-punk revival", "modern rock"],
  audienceSize: 1_850_000,
  spotifyUrl: `https://open.spotify.com/artist/${SEED_ID}`,
  popularity: 62,
};

export const FIXTURE_CANDIDATES: FixtureArtist[] = [
  {
    id: candId(1),
    name: "The Reytons",
    imageUrl: null,
    genres: ["indie rock", "garage rock", "modern rock"],
    audienceSize: 47_200,
    spotifyUrl: `https://open.spotify.com/artist/${candId(1)}`,
    popularity: 33,
  },
  {
    id: candId(2),
    name: "Carcass of the City",
    imageUrl: null,
    genres: ["post-punk revival", "indie rock"],
    audienceSize: 39_800,
    spotifyUrl: `https://open.spotify.com/artist/${candId(2)}`,
    popularity: 31,
  },
  {
    id: candId(3),
    name: "Mercury Girls Club",
    imageUrl: null,
    genres: ["indie rock", "art pop"],
    audienceSize: 34_100,
    spotifyUrl: `https://open.spotify.com/artist/${candId(3)}`,
    popularity: 29,
  },
  {
    id: candId(4),
    name: "Halogen Cinema",
    imageUrl: null,
    genres: ["modern rock", "shoegaze"],
    audienceSize: 28_600,
    spotifyUrl: `https://open.spotify.com/artist/${candId(4)}`,
    popularity: 27,
  },
  {
    id: candId(5),
    name: "Paper Anchors",
    imageUrl: null,
    genres: ["indie rock"],
    audienceSize: 21_400,
    spotifyUrl: `https://open.spotify.com/artist/${candId(5)}`,
    popularity: 24,
  },
  {
    id: candId(6),
    name: "Vast Continental",
    imageUrl: null,
    genres: ["stadium rock"],
    audienceSize: 940_000,
    spotifyUrl: `https://open.spotify.com/artist/${candId(6)}`,
    popularity: 52,
  },
];

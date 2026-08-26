import { lastfmEnabled } from "./lastfm";

/**
 * Bridge provider resolution.
 *
 * The bridge supplies what Spotify no longer gives new apps: a scene
 * graph, genre tags, and an audience-size metric.
 *
 *   - LASTFM_API_KEY set  → Last.fm (better similarity + tags + listeners)
 *   - otherwise           → Deezer (keyless, works immediately)
 *
 * Both are official public APIs; neither scrapes anything.
 */

export type BridgeKind = "lastfm" | "deezer";

export interface BridgeSourceInfo {
  bridge: BridgeKind;
  /** UI unit for the audience-size band, e.g. "fans" / "listeners". */
  sizeUnit: string;
  /** Where the size number comes from, for the colophon. */
  sizeAttribution: string;
}

export function getActiveBridge(): BridgeKind {
  return lastfmEnabled() ? "lastfm" : "deezer";
}

export function getBridgeSourceInfo(bridge: BridgeKind = getActiveBridge()): BridgeSourceInfo {
  return bridge === "lastfm"
    ? {
        bridge: "lastfm",
        sizeUnit: "listeners",
        sizeAttribution: "Last.fm listener counts",
      }
    : {
        bridge: "deezer",
        sizeUnit: "fans",
        sizeAttribution: "Deezer fan counts",
      };
}

export type BridgeKind = "lastfm" | "deezer";

export interface BridgeSourceInfo {
  bridge: BridgeKind;
  /** UI unit for the audience-size band, e.g. "fans" / "listeners". */
  sizeUnit: string;
  /** Where the size number comes from, for the colophon. */
  sizeAttribution: string;
}

export function getActiveBridge(): BridgeKind {
  return "deezer";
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

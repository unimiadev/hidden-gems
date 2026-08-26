/**
 * Name cross-matching between bridges (Deezer/Last.fm, name-keyed) and the
 * Spotify catalog. Conservative: when in doubt, no match — a wrong match
 * would put the wrong artist's artwork/link on a recommendation.
 */

export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip diacritics
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/^the /, "")
    .trim();
}

export interface SpotifyLike {
  name: string;
}

/** True when the Spotify entry and the bridge entry are the same artist. */
export function namesMatch(
  spotify: SpotifyLike,
  bridgeName: string,
): boolean {
  const a = normalizeName(spotify.name);
  const b = normalizeName(bridgeName);
  if (!a || !b) return false;
  // Exact normalized equality only. Featuring-suffix or containment
  // matching is deliberately NOT allowed: a wrong match puts the wrong
  // artist's artwork and Spotify link on a recommendation, while a
  // missed match merely shrinks the candidate pool.
  return a === b;
}

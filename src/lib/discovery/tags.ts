/**
 * Tag specificity — the difference between "matched because both artists
 * are tagged brazil" (weak, geographic) and "matched because both are
 * tagged post-punk revival" (a real scene descriptor).
 *
 * Two tiers:
 *   - GENERIC: countries, regions, languages, demographics, decades,
 *     behavioral tags, and umbrella genres so broad they say almost
 *     nothing about a shared sound ("brazil", "mpb", "indie", "rock",
 *     "male vocalists"). These are never claimed as match reasons.
 *   - everything else: scene descriptors worth citing ("post-punk
 *     revival", "shoegaze", "tropicalia", "noise pop").
 */

const GENERIC_TAGS = new Set([
  // geography & language
  "brazil", "brazilian", "brasil", "argentina", "argentinian", "mexican",
  "mexico", "american", "usa", "us", "uk", "british", "england", "scottish",
  "irish", "french", "german", "dutch", "spanish", "italian", "portuguese",
  "swedish", "norwegian", "danish", "finnish", "icelandic", "polish",
  "russian", "ukrainian", "japanese", "japan", "korean", "chinese",
  "australian", "canadian", "austrian", "swiss", "belgian", "turkish",
  "greek", "israeli", "indian", "indonesian", "thai", "vietnamese",
  "latin", "latin america", "nordic", "scandinavian", "slavic", "arabic",
  "african", "european", "american abroad", "world",
  // umbrella genres so broad they carry no scene information
  "mpb", "k-pop", "j-pop", "j-rock", "c-pop", "afrobeats", "reggaeton",
  "cumbia", "salsa", "bachata", "world music", "ethnic", "traditional",
  "rock", "pop", "indie", "alternative", "electronic", "dance", "metal",
  "hip hop", "hip-hop", "rap", "rnb", "r&b", "soul", "funk", "jazz",
  "blues", "classical", "folk", "country", "punk", "reggae", "ambient",
  "experimental", "instrumental", "acoustic", "lo-fi", "lounge",
  "soundtrack", "chill", "chillout", "relax", "study",
  // demographics & performance metadata
  "male vocalists", "female vocalists", "male vocalist", "female vocalist",
  "vocalist", "singer-songwriter", "duo", "trio", "band", "solo artist",
  // decades & eras
  "60s", "70s", "80s", "90s", "00s", "10s", "20s", "60s pop", "70s rock",
  "80s", "90s rock", "retro", "vintage", "oldies",
  // behavioral & platform noise
  "seen live", "favorite", "favorites", "favourite", "favourites",
  "love", "love at first listen", "beautiful", "sexy", "sad", "happy",
  "chill out", "sleep", "party", "summer", "rain", "night", "morning",
]);

/** True when a tag says nothing meaningful about a shared sound. */
export function isGenericTag(tag: string): boolean {
  return GENERIC_TAGS.has(tag.trim().toLowerCase());
}

/**
 * Shared tags worth citing: intersection of both artists' tags minus
 * generic noise, most specific first (longer compound tags tend to be
 * more scene-specific), capped.
 */
export function specificSharedTags(
  seedTags: string[],
  candidateTags: string[],
  max = 3,
): string[] {
  const a = new Set(seedTags.map((t) => t.trim().toLowerCase()).filter(Boolean));
  const shared = candidateTags
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && a.has(t.toLowerCase()) && !isGenericTag(t));
  const unique = [...new Set(shared)];
  unique.sort((x, y) => y.length - x.length);
  return unique.slice(0, max);
}

/**
 * Tags for card display: specific ones first; if an artist only has
 * generic tags, show those (still context) rather than nothing.
 */
export function displayTags(tags: string[], max = 3): string[] {
  const clean = tags.map((t) => t.trim()).filter(Boolean);
  const specific = clean.filter((t) => !isGenericTag(t));
  const chosen = specific.length > 0 ? specific : clean;
  return [...new Set(chosen)].slice(0, max);
}

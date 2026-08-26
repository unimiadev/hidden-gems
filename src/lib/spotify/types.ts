/**
 * Raw Spotify Web API payload shapes (subset we consume).
 * Everything here is UNTRUSTED input: normalizers must tolerate missing,
 * null, or malformed fields without crashing.
 */

export interface SpotifyImage {
  url?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface SpotifyArtist {
  id?: string | null;
  name?: string | null;
  genres?: string[] | null;
  images?: SpotifyImage[] | null;
  popularity?: number | null;
  followers?: { total?: number | null } | null;
  uri?: string | null;
}

export interface SpotifySearchResponse {
  artists?: {
    items?: SpotifyArtist[] | null;
    total?: number | null;
  } | null;
}

export interface SpotifyTokenResponse {
  access_token?: string | null;
  token_type?: string | null;
  expires_in?: number | null;
}

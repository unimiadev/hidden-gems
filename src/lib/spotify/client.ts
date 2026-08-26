import type { ProblemCode } from "@/lib/types";
import type { SpotifyTokenResponse } from "./types";

/**
 * Spotify Web API credentials flow (Client Credentials).
 * Secrets live server-side only; this module is never imported by client
 * components.
 */

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const API_BASE = "https://api.spotify.com/v1";

export class SpotifyError extends Error {
  /** Seconds to wait before retrying, when Spotify sent a Retry-After. */
  retryAfter?: number;
  /** Structured context (e.g. observed pool range) for smarter empty states. */
  details?: Record<string, unknown>;

  constructor(
    public code: ProblemCode,
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "SpotifyError";
  }
}

let cachedToken: { value: string; expiresAt: number } | null = null;

export function getCredentials(): { id: string; secret: string } {
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret || id.startsWith("your_") || secret.startsWith("your_")) {
    throw new SpotifyError(
      "CONFIG_MISSING",
      "Spotify API credentials are not configured",
    );
  }
  return { id, secret };
}

export async function getToken(): Promise<string> {
  const { id, secret } = getCredentials();
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now) return cachedToken.value;

  const basic = Buffer.from(`${id}:${secret}`).toString("base64");
  let res: Response;
  try {
    res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
      cache: "no-store",
    });
  } catch {
    throw new SpotifyError("SPOTIFY_DOWN", "Could not reach Spotify auth");
  }

  if (res.status === 401 || res.status === 400) {
    throw new SpotifyError(
      "CONFIG_MISSING",
      "Spotify rejected the configured credentials",
      res.status,
    );
  }
  if (res.status === 429) {
    throw new SpotifyError("RATE_LIMITED", "Rate limited by Spotify", 429);
  }
  if (!res.ok) {
    throw new SpotifyError(
      "SPOTIFY_DOWN",
      `Spotify auth failed (${res.status})`,
      res.status,
    );
  }

  const data = (await res.json().catch(() => null)) as
    | SpotifyTokenResponse
    | null;
  const token = data?.access_token;
  const expiresIn =
    typeof data?.expires_in === "number" ? data.expires_in : 3600;
  if (!token) {
    throw new SpotifyError("SPOTIFY_DOWN", "Malformed token response");
  }
  cachedToken = {
    value: token,
    expiresAt: now + Math.max(60, expiresIn - 120) * 1000,
  };
  return token;
}

export function invalidateToken(): void {
  cachedToken = null;
}

/** Authenticated GET against the Web API with one retry on stale-token 401. */
export async function spotifyGet<T>(path: string): Promise<T> {
  const token = await getToken();

  const attempt = async (t: string) => {
    try {
      return await fetch(`${API_BASE}${path}`, {
        headers: { Authorization: `Bearer ${t}` },
        cache: "no-store",
      });
    } catch {
      throw new SpotifyError(
        "SPOTIFY_DOWN",
        "Network failure reaching Spotify",
      );
    }
  };

  let res = await attempt(token);
  if (res.status === 401) {
    invalidateToken();
    res = await attempt(await getToken());
  }

  if (res.status === 429) {
    const err = new SpotifyError("RATE_LIMITED", "Spotify rate limit hit", 429);
    err.retryAfter = Number(res.headers.get("Retry-After") ?? "5");
    throw err;
  }
  if (res.status === 401) {
    throw new SpotifyError(
      "CONFIG_MISSING",
      "Spotify rejected credentials",
      401,
    );
  }
  if (res.status === 404) {
    throw new SpotifyError("INVALID_ARTIST", "Not found on Spotify", 404);
  }
  if (res.status >= 500) {
    throw new SpotifyError("SPOTIFY_DOWN", "Spotify unavailable", res.status);
  }
  if (!res.ok) {
    throw new SpotifyError(
      "SPOTIFY_DOWN",
      `Spotify error ${res.status}`,
      res.status,
    );
  }

  return (await res.json().catch(() => {
    throw new SpotifyError("SPOTIFY_DOWN", "Malformed JSON from Spotify");
  })) as T;
}

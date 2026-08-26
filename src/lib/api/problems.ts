import { SpotifyError } from "@/lib/spotify/client";
import type { ProblemCode } from "@/lib/types";

/**
 * Typed problem mapping shared by API routes.
 * Raw errors and stack traces never leave the server; the client only
 * ever sees a stable ProblemCode it can render copy for.
 */

export interface ProblemBody {
  error: {
    code: ProblemCode;
    message: string;
    /** Present on RATE_LIMITED: seconds until Spotify lifts the cap. */
    retryAfterSeconds?: number;
  };
}

export function problemResponse(err: unknown): {
  status: number;
  body: ProblemBody;
} {
  if (err instanceof SpotifyError) {
    const retryAfterSeconds =
      err.code === "RATE_LIMITED" && err.retryAfter
        ? Math.max(1, Math.round(err.retryAfter))
        : undefined;
    const status =
      err.code === "CONFIG_MISSING"
        ? 503
        : err.code === "INVALID_ARTIST"
          ? 404
          : err.code === "RATE_LIMITED"
            ? 429
            : 502; // SPOTIFY_DOWN and any future infra codes
    return {
      status,
      body: {
        error: {
          code: err.code,
          message: err.message,
          retryAfterSeconds,
        },
      },
    };
  }
  return {
    status: 500,
    body: {
      error: {
        code: "SPOTIFY_DOWN",
        message: "Unexpected discovery failure",
      },
    },
  };
}

export function jsonError(status: number, body: ProblemBody): Response {
  return Response.json(body, { status });
}

import { spotifyService } from "@/lib/spotify/service";
import { jsonError, problemResponse } from "@/lib/api/problems";
import { FIXTURE_CANDIDATES, FIXTURE_SEED } from "@/lib/fixtures";

export const dynamic = "force-dynamic";

/** GET /api/search?q=... — debounced artist search proxy. */
export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim();

  if (!q) {
    return Response.json({ artists: [] });
  }
  if (q.length > 80) {
    return Response.json({ artists: [] });
  }

  // Local visual-QA switch (HG_FIXTURES=1) — never active by default.
  if (process.env.HG_FIXTURES === "1") {
    const pool = [FIXTURE_SEED, ...FIXTURE_CANDIDATES];
    return Response.json({
      artists: pool.filter((a) =>
        a.name.toLowerCase().includes(q.toLowerCase()),
      ),
    });
  }

  try {
    const page = await spotifyService.searchArtists(q, 8);
    return Response.json({ artists: page.artists });
  } catch (err: unknown) {
    const { status, body } = problemResponse(err);
    return jsonError(status, body);
  }
}

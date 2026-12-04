export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const name = params.get("name")?.trim();
  if (!name || name.length > 512) return new Response(null, { status: 400 });
  const country = params.get("country") === "br" ? "br" : "us";
  const query = new URLSearchParams({ term: name, country, entity: "musicArtist", limit: "8" });
  const fallback = new URL("https://music.apple.com/" + country + "/search");
  fallback.searchParams.set("term", name);
  try {
    const res = await fetch("https://itunes.apple.com/search?" + query, { signal: AbortSignal.timeout(3500), next: { revalidate: 86400 } });
    if (res.ok) {
      const data = await res.json() as { results: { artistName: string; artistId: number }[] };
      const matches = data.results.filter(a => a.artistName.toLowerCase() === name.toLowerCase() && Number.isSafeInteger(a.artistId));
      if (matches.length === 1) return Response.redirect("https://music.apple.com/" + country + "/artist/" + matches[0].artistId, 302);
    }
  } catch { /* Keep listening available through the storefront search. */ }
  return Response.redirect(fallback, 302);
}

export function ArtistLinks({ artist, pt }: { artist: { id: string; name: string; deezerId?: string }; pt: boolean }) {
  const name = encodeURIComponent(artist.name);
  const services = [
    ["Spotify", "https://open.spotify.com/artist/" + artist.id],
    ["Deezer", artist.deezerId ? "https://www.deezer.com/artist/" + artist.deezerId : "https://www.deezer.com/search/" + name + "/artist"],
    ["Apple Music", "/listen/apple?name=" + name + "&country=" + (pt ? "br" : "us")],
  ];
  return <div className="flex flex-wrap items-center gap-x-4 gap-y-1">{services.map(([service, href]) =>
    <a key={service} href={href} target="_blank" rel="noopener noreferrer" aria-label={artist.name + " · " + service}
      className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold underline decoration-current/40 underline-offset-4 hover:decoration-current">{service}<span aria-hidden="true">↗</span></a>)}</div>;
}

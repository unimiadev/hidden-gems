import Image from "next/image";
import type { Artist } from "@/lib/types";

/**
 * Artist artwork with a printed monogram fallback when Spotify returns no
 * image (rare, but the app must never show a broken frame).
 */
export function ArtistAvatar({
  artist,
  size,
  className = "",
}: {
  artist: Pick<Artist, "name" | "imageUrl">;
  size: number;
  className?: string;
}) {
  if (artist.imageUrl) {
    return (
      <Image
        src={artist.imageUrl}
        alt=""
        width={size}
        height={size}
        className={`shrink-0 rounded-lg object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`halftone flex shrink-0 items-center justify-center rounded-lg border border-line bg-raised text-fluoro ${className}`}
      style={{ width: size, height: size }}
    >
      <span className="font-display text-lg font-extrabold uppercase">
        {artist.name.slice(0, 1)}
      </span>
    </span>
  );
}

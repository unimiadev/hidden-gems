"use client";

import { ArtistAvatar } from "./ArtistAvatar";
import type { Artist } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";

/** Visual confirmation of the chosen seed artist. */
export function SeedChip({
  artist,
  onChange,
}: {
  artist: Artist;
  onChange: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-3 rounded-xl border border-fluoro/60 bg-panel p-3">
      <ArtistAvatar artist={artist} size={48} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-ink">{artist.name}</p>
        <p className="truncate font-data text-[11px] uppercase tracking-wider text-mute">
          {artist.genres.slice(0, 2).join(" · ") || t.seedFallbackGenre}
        </p>
      </div>
      <button
        type="button"
        onClick={onChange}
        className="press min-h-11 shrink-0 rounded-lg border border-line px-3.5 py-2 font-data text-xs uppercase tracking-wide text-mute hover:border-fluoro hover:text-ink"
      >
        {t.seedChange}
      </button>
    </div>
  );
}

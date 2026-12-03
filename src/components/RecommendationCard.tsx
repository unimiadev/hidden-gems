"use client";

import { ArtistAvatar } from "./ArtistAvatar";
import { formatCompact } from "@/lib/format";
import { buildExplanation } from "@/lib/discovery/explain";
import { useI18n } from "@/lib/i18n/context";
import type { Recommendation } from "@/lib/types";

/**
 * One entry ON THE SHEET — not a card. Hairline rule above (except the
 * first), a folio numeral cropped by the sheet's left edge with a fluoro
 * misregistration ghost, and no box chrome: the sheet itself is the frame.
 * The dashed tether rail is drawn once by the parent sheet behind all
 * entries; the numeral column simply clears it.
 */
export function RecommendationCard({
  recommendation,
  seedName,
  seedSize,
  sizeUnit,
  bridge,
  bridgeLabel,
  index,
}: {
  recommendation: Recommendation;
  seedName: string;
  seedSize: number | null;
  sizeUnit: string;
  bridge: "deezer" | "lastfm";
  bridgeLabel: string;
  index: number;
}) {
  const { locale, t } = useI18n();
  const artist = recommendation.artist;
  const score = Math.round(recommendation.similarityScore);

  const explanation = buildExplanation(
    {
      seedName,
      artistName: artist.name,
      bridge,
      viaArtist: recommendation.viaArtist,
      genres: artist.genres,
      index,
      sharedTags: recommendation.sharedGenres,
      size: artist.audienceSize,
      seedSize,
      match: recommendation.match,
    },
    locale,
  );

  return (
    <li
      className={`unfold relative z-10 py-5 pr-4 sm:pr-6 ${
        index > 0 ? "border-t border-line" : "pt-6"
      }`}
      style={{ "--stagger": `${index * 90}ms` } as React.CSSProperties}
    >
      <div className="flex gap-3 sm:gap-4">
        {/* Folio numeral — full rank readable, first stroke kissing the
            trim edge, fluoro plate a hair off the ink plate */}
        <div className="relative -ml-1.5 w-16 shrink-0 select-none sm:-ml-2 sm:w-20">
          <span
            aria-hidden="true"
            className="misregistered block pl-1.5 font-display text-6xl font-extrabold leading-[0.85] tracking-tight text-ink sm:pl-2 sm:text-7xl"
          >
            {String(recommendation.rank).padStart(2, "0")}
          </span>
          <span className="sr-only">{t.rankOf(recommendation.rank, 5)}</span>
        </div>

        {/* Content — the dashed border IS the tether rail, continuous
            across flush-stacked entries */}
        <div className="min-w-0 flex-1 border-l border-dashed border-line pl-4">
          <div className="flex gap-3.5">
            <ArtistAvatar artist={artist} size={56} />
            <div className="min-w-0 flex-1">
              <h3 className="line-clamp-2 font-display text-lg font-extrabold leading-tight tracking-tight text-ink">
                {artist.name}
              </h3>
              <p className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 font-data text-sm tracking-tight text-ink">
                {formatCompact(artist.audienceSize ?? 0, locale)}
                <span className="text-[11px] uppercase tracking-wider text-mute">
                  {sizeUnit}
                </span>
              </p>
              <p className="mt-1 truncate font-data text-[11px] uppercase tracking-wider text-mute">
                {artist.genres.slice(0, 3).join(" · ") || "—"}
              </p>
            </div>
          </div>

          {/* Match meter */}
          <div className="mt-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <p className="font-data text-xs uppercase tracking-wider text-fluoro">
                {t.matchLabels[recommendation.matchType]}
              </p>
              <p className="font-data text-xs tracking-tight text-mute">
                {t.sceneMatch(score)}
              </p>
            </div>
            <div className="relative mt-1.5 h-2" aria-hidden="true">
              <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-raised" />
              <div
                className="halftone absolute left-0 top-1/2 h-2 -translate-y-1/2 rounded-sm text-fluoro"
                style={{ width: `${score}%` }}
              />
              <span
                className="needle absolute top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-ink"
                style={{ left: `${score}%` }}
              />
            </div>
          </div>

          {/* Field note — plain ink on the sheet, no inset box */}
          <p className="mt-3 font-data text-[13px] leading-relaxed text-ink/90">
            {explanation}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-mute">
              {t.tetheredTo(seedName)}{" "}
              {recommendation.sharedGenres.length > 0 ? (
                recommendation.sharedGenres.slice(0, 2).join(" & ")
              ) : (
                bridgeLabel
              )}
            </p>
            <a
              href={artist.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="press inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-ink px-3.5 text-xs font-bold uppercase tracking-wide text-ground hover:bg-fluoro"
            >
              {t.listenOnSpotify}
              <svg viewBox="0 0 14 14" className="size-3" aria-hidden="true">
                <path
                  d="M3 11L11 3M5 3h6v6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </li>
  );
}

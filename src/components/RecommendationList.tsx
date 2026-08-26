"use client";

import { RecommendationCard } from "./RecommendationCard";
import type { Artist, Recommendation } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";

/**
 * "Tonight's bill" — ONE continuous printed sheet, not five floating
 * cards. Entries are separated by hairline rules; folio numerals are
 * cropped at the sheet's left edge with a fluoro misregistration ghost;
 * a single dashed tether rail runs the sheet's full height. The seed
 * artist is the headline lockup, the way a concert bill names its act.
 */
export function RecommendationList({
  recommendations,
  seed,
  seedSize,
  sizeUnit,
  bridge,
  bridgeLabel,
}: {
  recommendations: Recommendation[];
  seed: Artist;
  seedSize: number | null;
  sizeUnit: string;
  bridge: "deezer" | "lastfm";
  bridgeLabel: string;
}) {
  const { t } = useI18n();
  return (
    <section aria-label={t.billHeading}>
      {/* Bill header lockup */}
      <header className="mb-5 border-y border-line py-4">
        <h2 className="font-display text-[clamp(1.6rem,5.4vw,2.5rem)] font-extrabold uppercase leading-[1.02] tracking-tight text-ink">
          {t.billSub(seed.name).split(seed.name).length > 1 ? (
            <>
              {t.billSub(seed.name).split(seed.name)[0]}
              <span className="text-fluoro">{seed.name}</span>
              {t.billSub(seed.name).split(seed.name)[1]}
            </>
          ) : (
            t.billSub(seed.name)
          )}
        </h2>
        <p className="mt-1.5 font-data text-[11px] uppercase tracking-[0.18em] text-mute">
          {t.billHeading} · {bridgeLabel}
        </p>
      </header>

      {/* The sheet — one continuous tether rail runs behind every entry */}
      <ol className="bill-sheet relative overflow-hidden rounded-lg border border-line shadow-[0_24px_48px_-28px_rgb(0_0_0/0.95)]">
        {recommendations.map((rec, index) => (
          <RecommendationCard
            key={rec.artist.id}
            recommendation={rec}
            seedName={seed.name}
            seedSize={seedSize}
            sizeUnit={sizeUnit}
            bridge={bridge}
            bridgeLabel={bridgeLabel}
            index={index}
          />
        ))}
      </ol>
    </section>
  );
}

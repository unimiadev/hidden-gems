"use client";

import { formatCompact } from "@/lib/format";
import { suggestBand } from "@/lib/format";
import { useI18n } from "@/lib/i18n/context";
import type { ListenerRange, ProblemCode } from "@/lib/types";

/** Friendly, recoverable states. Raw API errors never surface here. */

export function EmptyRangeState({
  poolRange,
  sizeUnit,
  onWiden,
  onSuggest,
}: {
  /** Size span the scene graph actually offered, when known. */
  poolRange: { min: number; max: number } | null;
  sizeUnit: string;
  onWiden: () => void;
  onSuggest: (range: ListenerRange) => void;
}) {
  const { locale, t } = useI18n();
  const suggested = suggestBand(poolRange);
  return (
    <div className="rounded-xl border border-line bg-panel p-6 text-center">
      <p className="font-display text-lg font-bold tracking-tight text-ink">
        {t.emptyTitle}
      </p>
      {poolRange && suggested ? (
        <>
          <p className="mx-auto mt-1.5 max-w-xs text-sm leading-relaxed text-mute">
            {t.emptyScenePlays(
              formatCompact(poolRange.min, locale),
              formatCompact(poolRange.max, locale),
              sizeUnit,
            )}
          </p>
          <button
            type="button"
            onClick={() =>
              onSuggest({ min: suggested.min, max: suggested.max })
            }
            className="press mt-4 min-h-11 rounded-lg bg-fluoro px-4 py-2.5 text-sm font-bold text-ground hover:bg-fluoro-deep hover:text-ink"
          >
            {t.emptySuggest(
              formatCompact(suggested.min, locale),
              formatCompact(suggested.max, locale),
            )}
          </button>
        </>
      ) : (
        <>
          <p className="mx-auto mt-1.5 max-w-xs text-sm leading-relaxed text-mute">
            {t.emptyGeneric(sizeUnit)}
          </p>
          <button
            type="button"
            onClick={onWiden}
            className="press mt-4 min-h-11 rounded-lg bg-fluoro px-4 py-2.5 text-sm font-bold text-ground hover:bg-fluoro-deep hover:text-ink"
          >
            {t.emptyWiden}
          </button>
        </>
      )}
    </div>
  );
}

function humanWait(seconds: number, locale: "en" | "pt-BR"): string {
  if (seconds >= 3600) {
    const h = Math.max(1, Math.round(seconds / 3600));
    return locale === "pt-BR" ? `cerca de ${h} horas` : `about ${h} hours`;
  }
  const m = Math.max(1, Math.round(seconds / 60));
  return locale === "pt-BR" ? `cerca de ${m} minutos` : `about ${m} minutes`;
}

export function ErrorState({
  code,
  onRetry,
  retryAfterSeconds,
}: {
  code: ProblemCode;
  onRetry: () => void;
  retryAfterSeconds?: number;
}) {
  const { locale, t } = useI18n();
  const isQuota = code === "RATE_LIMITED" && retryAfterSeconds !== undefined && retryAfterSeconds > 120;
  return (
    <div role="alert" className="rounded-xl border border-line bg-panel p-6">
      <p className="font-display text-lg font-bold tracking-tight text-ink">
        {isQuota ? t.quotaTitle : t.errorTitle(code)}
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-mute">
        {isQuota ? t.quotaBody(humanWait(retryAfterSeconds, locale)) : t.errorBody(code)}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="press mt-4 min-h-11 rounded-lg border border-line px-4 py-2.5 text-sm font-bold text-ink hover:border-fluoro"
      >
        {t.retry}
      </button>
    </div>
  );
}

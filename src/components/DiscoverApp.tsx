"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArtistSearch } from "./ArtistSearch";
import { SeedChip } from "./SeedChip";
import { ListenerRange } from "./ListenerRange";
import { DiscoveryButton } from "./DiscoveryButton";
import { LoadingState } from "./LoadingState";
import { ShareDiscovery } from "./ShareDiscovery";
import { RecommendationList } from "./RecommendationList";
import { EmptyRangeState, ErrorState } from "./States";
import { LanguagePicker } from "./LanguagePicker";
import { useI18n } from "@/lib/i18n/context";
import { formatCompact } from "@/lib/format";
import type { Artist, ProblemCode, Recommendation } from "@/lib/types";
import type { DiscoverSourceInfo } from "./source";

type Phase =
  | { kind: "form" }
  | { kind: "loading"; seedName: string }
  | { kind: "done"; range: { min: number; max: number }; seed: Artist; recommendations: Recommendation[] }
  | {
      kind: "empty";
      seedName: string;
      poolRange: { min: number; max: number } | null;
    }
  | { kind: "error"; code: ProblemCode; retryAfterSeconds?: number };

const MIN_RUN_MS = 2100;
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const BRIDGE_LABEL: Record<string, { en: string; "pt-BR": string }> = {
  deezer: { en: "Deezer related artists", "pt-BR": "artistas relacionados da Deezer" },
  lastfm: { en: "Last.fm similarity", "pt-BR": "artistas similares do Last.fm" },
};

export function DiscoverApp({
  source: initialSource,
}: {
  source: DiscoverSourceInfo;
}) {
  const { locale, t } = useI18n();
  const [source, setSource] = useState(initialSource);
  const bridgeLabel = BRIDGE_LABEL[source.bridge]?.[locale] ?? source.sizeAttribution;
  const sizeUnit = t.units[source.sizeUnit] ?? source.sizeUnit;

  const [seed, setSeed] = useState<Artist | null>(null);
  const [range, setRange] = useState({ min: 10_000, max: 50_000 });
  const [phase, setPhase] = useState<Phase>({ kind: "form" });

  const abortRef = useRef<AbortController | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const lastRunRef = useRef<{ seedId: string; range: typeof range } | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const runDiscovery = useCallback(
    async (rangeOverride?: { min: number; max: number }) => {
    if (!seed) return;
    const activeRange = rangeOverride ?? range;
    lastRunRef.current = { seedId: seed.id, range: activeRange };
    setPhase({ kind: "loading", seedName: seed.name });

    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    try {
      const [res] = await Promise.all([
        fetch("/api/discover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ seedArtistId: seed.id, range: activeRange }),
          signal: controller.signal,
        }),
        // Hold the stage long enough for the narrated theater to read —
        // every dig gets the full show.
        delay(MIN_RUN_MS),
      ]);

      const data = (await res.json().catch(() => null)) as
        | {
            source?: DiscoverSourceInfo;
            seed?: Artist | null;
            recommendations?: Recommendation[];
            empty?: boolean;
            poolRange?: { min: number; max: number } | null;
            error?: { code?: ProblemCode; retryAfterSeconds?: number };
          }
        | null;

      if (!res.ok) {
        setPhase({
          kind: "error",
          code: data?.error?.code ?? "SPOTIFY_DOWN",
          retryAfterSeconds: data?.error?.retryAfterSeconds,
        });
        return;
      }

      if (!data || !Array.isArray(data.recommendations)) {
        setPhase({ kind: "error", code: "SPOTIFY_DOWN" });
        return;
      }

      if (data.source) setSource(data.source);
      if (data.empty || data.recommendations.length === 0) {
        setPhase({
          kind: "empty",
          seedName: seed.name,
          poolRange: data.poolRange ?? null,
        });
        return;
      }

      setPhase({
        kind: "done",
        range: activeRange,
        seed: data.seed ?? seed,
        recommendations: data.recommendations,
      });

      requestAnimationFrame(() => {
        const prefersReduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        resultsRef.current?.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          block: "start",
        });
      });
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        setPhase({ kind: "error", code: "SPOTIFY_DOWN" });
      }
    }
    },
    [seed, range],
  );

  const widenAndRerun = useCallback(() => {
    const next = {
      min: Math.max(1_000, Math.round(range.min / 2)),
      max: Math.min(5_000_000, Math.round(range.max * 2)),
    };
    setRange(next);
    // Run against the widened band immediately — the override avoids the
    // stale-closure trap of re-reading `range` before the state lands.
    void runDiscovery(next);
  }, [range, runDiscovery]);

  const announcement =
    phase.kind === "loading"
      ? t.announceLoading
      : phase.kind === "done"
        ? t.announceResults(phase.recommendations.length)
        : phase.kind === "empty"
          ? t.announceEmpty
          : phase.kind === "error"
            ? t.announceError
            : "";

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8 lg:pb-16">
      {/* Masthead */}
      <header className="flex items-center justify-between gap-3 pt-7">
        <p className="font-display text-2xl font-extrabold tracking-tight text-ink">
          Hidden&nbsp;Gems<span aria-hidden="true">*</span>
        </p>
        <div className="flex items-center gap-3">
          <p className="hidden font-data text-[11px] uppercase tracking-[0.18em] text-mute sm:block">
            {t.tagline}
          </p>
          <LanguagePicker />
        </div>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(340px,420px)_1fr] lg:gap-14">
        {/* Control rail */}
        <div className="min-w-0 lg:sticky lg:top-8 lg:self-start">
          <h1 className="font-display text-[clamp(2rem,6.4vw,3.25rem)] font-extrabold leading-[1.04] tracking-tight text-ink">
            {t.heroTitle}
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-mute">
            {t.heroBody}
          </p>

          <div ref={controlsRef} className="mt-7 space-y-6">
            <section aria-label={t.searchLabel}>
              <h2 className="mb-2.5 font-data text-xs uppercase tracking-[0.16em] text-mute">
                {t.searchLabel}
              </h2>
              {seed ? (
                <SeedChip
                  artist={seed}
                  onChange={() => {
                    setSeed(null);
                    setPhase({ kind: "form" });
                  }}
                />
              ) : (
                <ArtistSearch
                  onSelect={(artist) => setSeed(artist)}
                />
              )}
            </section>

            <section aria-label={t.rangeHeading}>
              <h2 className="mb-3 font-display text-base font-bold tracking-tight text-ink">
                {t.rangeHeading}
              </h2>
              <p className="mb-3 text-sm text-mute">{locale === "pt-BR" ? "A faixa usa o total de fãs de cada artista na Deezer. Os ouvintes mensais do Spotify podem variar bastante." : "This range uses each artist’s total fan count on Deezer. Spotify monthly listeners can differ substantially."}</p>
              <ListenerRange
                value={range}
                onChange={setRange}
                sizeUnit={sizeUnit}
              />
            </section>
          </div>

          {/* Desktop CTA lives in the rail and never dead-ends: after the
              bill, the label carries the band it will run. */}
          <div className="mt-7 hidden lg:block">
            <DiscoveryButton
              onClick={() => void runDiscovery()}
              disabled={!seed}
              pending={phase.kind === "loading"}
              label={
                phase.kind === "done"
                  ? t.rerunLabel(
                      formatCompact(range.min, locale),
                      formatCompact(range.max, locale),
                    )
                  : undefined
              }
            />
          </div>
        </div>

        {/* Results column */}
        <div ref={resultsRef} className="min-w-0 scroll-mt-28 min-h-[12rem]">
          {phase.kind === "form" && <GhostBill rows={3} />}

          {phase.kind === "loading" && (
            <LoadingState
              seedName={phase.seedName}
            />
          )}

          {phase.kind === "done" && (
            <>
              <RecommendationList
                recommendations={phase.recommendations}
                seed={phase.seed}
                seedSize={phase.seed.audienceSize}
                sizeUnit={sizeUnit}
                bridge={source.bridge}
                bridgeLabel={bridgeLabel}
              />
              <ShareDiscovery key={locale + phase.seed.id + JSON.stringify(phase.range)} selection={{
                version: 1, locale, bridge: source.bridge, range: phase.range,
                seed: { id: phase.seed.id, name: phase.seed.name, deezerId: phase.seed.deezerId, imageUrl: phase.seed.imageUrl },
                artists: phase.recommendations.map(({ artist, similarityScore }) => ({
                  id: artist.id, name: artist.name, deezerId: artist.deezerId, imageUrl: artist.imageUrl, score: similarityScore,
                })),
              }} />
            </>
          )}

          {phase.kind === "empty" && (
            <EmptyRangeState
              poolRange={phase.poolRange}
              sizeUnit={sizeUnit}
              onWiden={widenAndRerun}
              onSuggest={(suggested) => {
                setRange(suggested);
                void runDiscovery(suggested);
              }}
            />
          )}

          {phase.kind === "error" && (
            <ErrorState
              code={phase.code}
              retryAfterSeconds={phase.retryAfterSeconds}
              onRetry={() => void runDiscovery()}
            />
          )}
        </div>
      </div>

      {/* Colophon */}
      <footer className="mt-16 border-t border-line pt-4 pb-2">
        <p className="font-data text-[11px] leading-relaxed tracking-wide text-mute">
          {t.colophon}
        </p>
      </footer>

      {/* Mobile pinned CTA — always present so the loop never dead-ends.
          While digging it collapses to a slim progress strip instead of
          competing with the theater panel. Safe-area padding keeps it
          clear of the iPhone home indicator. */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ground/95 px-4 pt-3 backdrop-blur-sm lg:hidden"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        {phase.kind === "loading" ? (
          <div className="flex items-center gap-3" role="status" aria-label={t.loadingAria}>
            <div className="relative h-1 w-24 overflow-hidden rounded-full bg-raised" aria-hidden="true">
              <span className="needle-sweep absolute top-0 h-full w-10 rounded-full bg-fluoro" />
            </div>
            <p className="font-data text-[13px] text-ink">{t.ctaPending}</p>
          </div>
        ) : (
          <DiscoveryButton
            onClick={() => void runDiscovery()}
            disabled={!seed}
            pending={false}
            label={
              phase.kind === "done"
                ? t.rerunLabel(
                    formatCompact(range.min, locale),
                    formatCompact(range.max, locale),
                  )
                : undefined
            }
          />
        )}
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </div>
  );
}

/**
 * Ghost bill — the empty results column previews the printed sheet to
 * come: one dashed sheet outline, hairline rules between ghost entries.
 * Purely decorative: aria-hidden, never interactive.
 */
function GhostBill({ rows }: { rows: number }) {
  return (
    <div
      aria-hidden="true"
      className="bill-sheet overflow-hidden rounded-lg border border-dashed border-line opacity-50"
    >
      <ol>
        {Array.from({ length: rows }, (_, i) => (
          <li
            key={i}
            className={`flex items-center gap-4 py-4 pl-1 pr-4 ${
              i > 0 ? "border-t border-line" : ""
            }`}
          >
            <span className="-ml-1.5 w-16 shrink-0 pl-1.5 text-left font-display text-6xl font-extrabold leading-[0.85] text-faint">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="size-14 rounded-lg border border-dashed border-line" />
            <span className="flex-1 space-y-2">
              <span className="block h-3.5 w-1/2 rounded-sm bg-raised" />
              <span className="block h-2.5 w-1/3 rounded-sm bg-raised" />
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

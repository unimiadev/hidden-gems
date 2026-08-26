"use client";

import { useId, useMemo, useRef } from "react";
import {
  PRESET_RANGES,
  formatCompact,
  snap,
} from "@/lib/format";
import { useI18n } from "@/lib/i18n/context";
import type { ListenerRange as RangeValue } from "@/lib/types";

/**
 * "How underground?" — presets plus a custom dual-thumb slider.
 *
 * The slider is logarithmic: underground bands live between 1K and ~5M,
 * and a linear axis would crush 10K–50K into a few pixels. Values snap to
 * a 1-2-5 ladder so readouts stay human ("20K", not "21,347").
 */

const LOG_MIN = Math.log10(1_000);
const LOG_MAX = Math.log10(5_000_000);
const STEPS = 1000;

const TICKS = [1_000, 10_000, 100_000, 1_000_000];

function listenersToPos(listeners: number): number {
  const clamped = Math.min(Math.max(listeners, 1_000), 5_000_000);
  return Math.round(((Math.log10(clamped) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * STEPS);
}

function posToListeners(pos: number): number {
  const t = pos / STEPS;
  return 10 ** (LOG_MIN + t * (LOG_MAX - LOG_MIN));
}

export interface PresetOption {
  id: string;
  label: string;
}

function activePresetId(range: RangeValue): string | null {
  return PRESET_RANGES.find((p) => p.min === range.min && p.max === range.max)?.id ?? null;
}

export function ListenerRange({
  value,
  onChange,
  sizeUnit = "listeners",
}: {
  value: RangeValue;
  onChange: (range: RangeValue) => void;
  /** Unit label from the active bridge, e.g. "fans" / "listeners". */
  sizeUnit?: string;
}) {
  const groupId = useId();
  const minInputRef = useRef<HTMLInputElement>(null);
  const minPos = listenersToPos(value.min);
  const maxPos = listenersToPos(value.max);

  // Fill band + tick positions are derived, never state.
  const fill = useMemo(
    () => ({ left: `${minPos / 10}%`, width: `${(maxPos - minPos) / 10}%` }),
    [minPos, maxPos],
  );

  const setMin = (pos: number) => {
    const nextMin = Math.min(snap(posToListeners(pos)), value.max);
    onChange({ min: nextMin, max: Math.max(nextMin, value.max) });
  };
  const setMax = (pos: number) => {
    const nextMax = Math.max(snap(posToListeners(pos)), value.min);
    onChange({ min: Math.min(nextMax, value.min), max: nextMax });
  };

  const isCustom = activePresetId(value) === null;
  const { locale, t } = useI18n();

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.rangeGroupLabel}>
        {PRESET_RANGES.map((preset) => {
          const active = activePresetId(value) === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              title={t.presetCaptions[preset.id]}
              onClick={() =>
                onChange({ min: preset.min, max: preset.max })
              }
              className={`press min-h-11 rounded-sm border px-3.5 py-2 font-data text-xs uppercase tracking-wider ${
                active
                  ? "border-fluoro bg-fluoro text-ground"
                  : "border-line bg-panel text-mute hover:border-faint hover:text-ink"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
        {/* "Custom" is live: it hands the user the sliders (focusing the
            min thumb) whenever the current band matches no preset. */}
        <button
          type="button"
          aria-pressed={isCustom}
          onClick={() => minInputRef.current?.focus()}
          className={`press min-h-11 rounded-sm border px-3.5 py-2 font-data text-xs uppercase tracking-wider ${
            isCustom
              ? "border-fluoro bg-fluoro text-ground"
              : "border-line bg-panel text-mute hover:border-faint hover:text-ink"
          }`}
        >
          {t.custom}
        </button>
      </div>

      <div className="mt-6 px-1">
        {/* Track */}
        <div className="relative h-11">
          <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-raised" />
          <div
            className="halftone absolute top-1/2 h-4 -translate-y-1/2 rounded-sm text-fluoro transition-all duration-200 ease-out"
            style={fill}
            aria-hidden="true"
          />
          <input
            type="range"
            className="range-input"
            min={0}
            max={STEPS}
            step={1}
            value={minPos}
            aria-label={`Minimum ${sizeUnit}`}
            aria-valuetext={formatCompact(value.min)}
            onChange={(e) => setMin(Number(e.target.value))}
          />
          <input
            type="range"
            className="range-input"
            min={0}
            max={STEPS}
            step={1}
            value={maxPos}
            aria-label={`Maximum ${sizeUnit}`}
            aria-valuetext={formatCompact(value.max)}
            onChange={(e) => setMax(Number(e.target.value))}
          />
        </div>

        {/* Scale */}
        <div className="relative mt-1 h-4" aria-hidden="true">
          {TICKS.map((tick) => (
            <span
              key={tick}
              className="absolute -translate-x-1/2 font-data text-[11px] uppercase tracking-wider text-mute"
              style={{ left: `${(listenersToPos(tick) / STEPS) * 100}%` }}
            >
              {tick === 1_000 ? "1K" : tick === 1_000_000 ? "1M" : `${Math.round(tick / 1_000)}K`}
            </span>
          ))}
        </div>

        {/* Readout */}
        <p
          id={`${groupId}-readout`}
          aria-live="polite"
          className="mt-4 font-data text-lg tracking-tight text-ink"
        >
          {formatCompact(value.min, locale)}
          <span className="mx-2 text-fluoro">→</span>
          {formatCompact(value.max, locale)}
          <span className="ml-2 text-xs uppercase tracking-wider text-mute">
            {sizeUnit}
          </span>
        </p>
        {activePresetId(value) !== null && (
          <p className="mt-1 font-data text-[11px] uppercase tracking-wider text-mute">
            {t.presetCaptions[activePresetId(value) ?? ""]}
          </p>
        )}
      </div>
    </div>
  );
}

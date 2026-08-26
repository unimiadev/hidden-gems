"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n/context";

/**
 * Loading theater: a damped needle sweeps the band while the run narrates
 * itself in four printed stages. Plays in full on every dig.
 */
export function LoadingState({
  seedName,
  bridgeLabel = "the scene graph",
}: {
  seedName: string;
  bridgeLabel?: string;
}) {
  const { t } = useI18n();
  const steps = [
    t.loadingSteps.scene(seedName),
    t.loadingSteps.dig(bridgeLabel),
    t.loadingSteps.sizes,
    t.loadingSteps.press,
  ];
  const [stage, setStage] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setStage((s) => Math.min(s + 1, steps.length - 1));
    }, 620);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [steps.length]);

  return (
    <div
      role="status"
      aria-label={t.loadingAria}
      className="rounded-xl border border-line bg-panel p-5"
    >
      <p className="font-display text-base font-bold tracking-tight text-ink">
        {t.loadingTitle(seedName)}
      </p>

      {/* Sweeping needle */}
      <div className="relative mt-4 h-1 overflow-hidden rounded-full bg-raised" aria-hidden="true">
        <span className="needle-sweep absolute top-0 h-full w-16 rounded-full bg-fluoro" />
      </div>

      <ul className="mt-4 space-y-2">
        {steps.map((label, index) => {
          const done = index < stage;
          const current = index === stage;
          return (
            <li
              key={label}
              className={`flex items-center gap-2.5 font-data text-[13px] transition-opacity duration-300 ${
                done || current ? "opacity-100" : "opacity-35"
              }`}
              aria-current={current ? "step" : undefined}
            >
              <span
                className={`flex size-4 shrink-0 items-center justify-center ${
                  done ? "text-fluoro" : "text-faint"
                }`}
                aria-hidden="true"
              >
                {done ? (
                  <svg viewBox="0 0 14 14" className="size-3.5">
                    <path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  "·"
                )}
              </span>
              <span className={done ? "text-mute line-through decoration-line" : "text-ink"}>
                {label}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

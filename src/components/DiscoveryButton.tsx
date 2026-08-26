"use client";

import { useI18n } from "@/lib/i18n/context";

/**
 * The one big action. Pressed-travel physicality, fluoro ink stamp.
 * After the first bill, the label carries the band it will run so the
 * control never dead-ends and range edits are never silent.
 */
export function DiscoveryButton({
  onClick,
  disabled,
  pending,
  label,
}: {
  onClick: () => void;
  disabled: boolean;
  pending: boolean;
  /** Overrides the default label (e.g. "Montar cartaz · 10 mil → 50 mil"). */
  label?: string;
}) {
  const { t } = useI18n();
  const text = pending ? t.ctaPending : (label ?? t.cta);
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || pending}
      className={`press w-full rounded-xl py-4 font-display text-base font-extrabold tracking-tight shadow-[0_14px_30px_-14px_rgb(0_0_0/0.85)] sm:text-lg ${
        disabled || pending
          ? "cursor-not-allowed bg-raised text-faint shadow-none"
          : "bg-fluoro text-ground hover:bg-fluoro-deep hover:text-ink"
      }`}
    >
      {text}
    </button>
  );
}

"use client";

import { useI18n } from "@/lib/i18n/context";
import { LOCALES, type Locale } from "@/lib/i18n/locale";

/**
 * Language dropdown — a native select (best screen-reader and touch
 * behavior), styled into the print world. Persisted by the provider.
 * Options use compact codes so the masthead never overflows on narrow
 * screens; the full name rides on the option's label for a11y.
 */
const CODES: Record<Locale, string> = {
  en: "EN",
  "pt-BR": "PT-BR",
};

export function LanguagePicker() {
  const { locale, setLocale, t } = useI18n();
  return (
    <select
      value={locale}
      onChange={(e) => setLocale(e.target.value as Locale)}
      aria-label={t.languageLabel}
      title={t.languageLabel}
      className="press min-h-11 cursor-pointer rounded-sm border border-line bg-panel px-2.5 py-2 font-data text-xs uppercase tracking-wider text-mute hover:border-faint hover:text-ink"
    >
      {LOCALES.map((l) => (
        <option key={l} value={l}>
          {CODES[l]}
        </option>
      ))}
    </select>
  );
}

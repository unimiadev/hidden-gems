"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { LOCALE_COOKIE, type Locale } from "./locale";
import { getDictionary, type Dictionary } from "./dictionaries";

/**
 * Client i18n. The server picks the initial locale (cookie, falling back
 * to Accept-Language) so SSR already renders the right language. The
 * dropdown updates state and persists the choice in a cookie — no
 * post-mount state switching, no hydration flash. <html lang> follows.
 */

interface I18nValue {
  locale: Locale;
  t: Dictionary;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    // Persist for a year so the server renders this language next visit.
    document.cookie = `${LOCALE_COOKIE}=${next}; max-age=31536000; path=/; samesite=lax`;
  }, []);

  const value = useMemo<I18nValue>(
    () => ({ locale, t: getDictionary(locale), setLocale }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}

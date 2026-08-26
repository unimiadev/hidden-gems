import { headers } from "next/headers";
import type { Locale } from "./locale";
import { DEFAULT_LOCALE, isLocale, localeFromAcceptLanguage } from "./locale";
import { LOCALE_COOKIE } from "./locale";

/**
 * Server-side locale resolution: stored cookie wins, then Accept-Language,
 * then the default. Used by the layout (html lang + metadata) and the page
 * (initial provider locale).
 */
export async function resolveLocale(): Promise<Locale> {
  const headerList = await headers();
  const cookie = headerList
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${LOCALE_COOKIE}=`));
  if (cookie) {
    const value = cookie.slice(LOCALE_COOKIE.length + 1);
    if (isLocale(value)) return value;
  }
  return localeFromAcceptLanguage(headerList.get("accept-language")) ?? DEFAULT_LOCALE;
}

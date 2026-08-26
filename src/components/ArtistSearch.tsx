"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Artist } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
import { ArtistAvatar } from "./ArtistAvatar";

interface ArtistSearchProps {
  onSelect: (artist: Artist) => void;
}

/**
 * Accessible combobox artist search.
 * Debounced (280ms), cancellable, keyboard-navigable, with a small
 * per-session result cache so retyping never refires identical queries.
 */
export function ArtistSearch({ onSelect }: ArtistSearchProps) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Artist[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [networkError, setNetworkError] = useState(false);

  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cacheRef = useRef<Map<string, Artist[]>>(new Map());
  const seqRef = useRef(0);

  const fetchResults = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      setOpen(false);
      return;
    }
    const cachedHits = cacheRef.current.get(trimmed.toLowerCase());
    if (cachedHits) {
      setResults(cachedHits);
      setActiveIndex(-1);
      setOpen(true);
      setLoading(false);
      return;
    }

    const seq = ++seqRef.current;
    setLoading(true);
    setNetworkError(false);
    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(trimmed)}`,
        // Results older than a keystroke are discarded below.
        { signal: AbortSignal.timeout(8000) },
      );
      if (!res.ok) throw new Error("search failed");
      const data = (await res.json()) as { artists?: Artist[] };
      if (seq !== seqRef.current) return;
      const artists = Array.isArray(data.artists) ? data.artists : [];
      cacheRef.current.set(trimmed.toLowerCase(), artists);
      setResults(artists);
      setActiveIndex(-1);
      setOpen(true);
    } catch {
      if (seq === seqRef.current) setNetworkError(true);
    } finally {
      if (seq === seqRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handle = setTimeout(() => void fetchResults(query), 280);
    return () => clearTimeout(handle);
  }, [query, fetchResults]);

  // Close on outside pointer.
  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const select = useCallback(
    (artist: Artist) => {
      setOpen(false);
      setQuery("");
      setResults([]);
      onSelect(artist);
      inputRef.current?.blur();
    },
    [onSelect],
  );

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || results.length === 0) {
      if (event.key === "Escape") setQuery("");
      return;
    }
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((i) => (i + 1) % results.length);
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((i) => (i <= 0 ? results.length - 1 : i - 1));
        break;
      case "Enter": {
        event.preventDefault();
        const pick =
          activeIndex >= 0 ? results[activeIndex] : (results[0] ?? null);
        if (pick) select(pick);
        break;
      }
      case "Escape":
        event.preventDefault();
        setOpen(false);
        break;
    }
  };

  const showEmpty = open && !loading && results.length === 0 && query.trim().length >= 2;

  return (
    <div ref={rootRef} className="relative">
      <label htmlFor="artist-search" className="sr-only">
        {t.searchPlaceholder}
      </label>
      <div className="flex items-center gap-2 rounded-xl border border-line bg-panel px-4 shadow-[0_10px_24px_-16px_rgb(0_0_0/0.9)] focus-within:border-ink">
        <SearchGlyph />
        <input
          ref={inputRef}
          id="artist-search"
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
          }
          autoComplete="off"
          placeholder={t.searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => {
            if (results.length > 0) setOpen(true);
          }}
          className="h-13 w-full bg-transparent py-3.5 text-base text-ink outline-none placeholder:text-mute focus-visible:outline-none"
        />
        {loading && (
          <span
            aria-hidden="true"
            className="size-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-fluoro"
          />
        )}
        {query && !loading && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
              setOpen(false);
              inputRef.current?.focus();
            }}
            aria-label={t.clearSearch}
            className="press -ml-1 flex size-11 shrink-0 items-center justify-center rounded-full text-mute hover:bg-raised hover:text-ink"
          >
            <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
              <path
                d="M3 3l10 10M13 3L3 13"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>

      {networkError && (
        <p role="status" className="mt-2 px-1 font-data text-xs tracking-wide text-mute">
          {t.searchUnavailable}
        </p>
      )}

      {open && results.length > 0 && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={t.searchLabel}
          className="absolute inset-x-0 top-full z-40 mt-2 max-h-[19rem] overflow-y-auto rounded-xl border border-line bg-panel p-1.5 shadow-[0_18px_38px_-12px_rgb(0_0_0/0.85)]"
        >
          {results.map((artist, index) => (
            <li key={artist.id} id={`${listboxId}-opt-${index}`} role="option" aria-selected={index === activeIndex}>
              <button
                type="button"
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => select(artist)}
                onMouseMove={() => setActiveIndex(index)}
                className={`flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors ${
                  index === activeIndex ? "bg-raised" : ""
                }`}
              >
                <ArtistAvatar artist={artist} size={44} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">
                    {artist.name}
                  </span>
                  <span className="block truncate font-data text-[11px] uppercase tracking-wider text-mute">
                    {artist.genres.slice(0, 2).join(" · ") || t.seedFallbackGenre}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {showEmpty && (
        <div
          role="status"
          className="absolute inset-x-0 top-full z-40 mt-2 rounded-xl border border-line bg-panel p-4 shadow-[0_18px_38px_-12px_rgb(0_0_0/0.85)]"
        >
          <p className="text-sm font-semibold text-ink">{t.searchEmptyTitle}</p>
          <p className="mt-0.5 text-sm text-mute">{t.searchEmptyBody}</p>
        </div>
      )}
    </div>
  );
}

function SearchGlyph() {
  return (
    <svg viewBox="0 0 20 20" className="size-4.5 shrink-0 text-mute" aria-hidden="true">
      <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

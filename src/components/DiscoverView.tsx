import React, { useEffect, useRef, useState } from 'react';
import { Egg, Gift, Ghost, Heart, Loader2, Search, Sparkles, Star, Sun, X } from 'lucide-react';
import type { DiscoverItem, DiscoverResponse, LanguageCode, MediaType, SeasonalTheme } from '../types';
import { fill, type TranslationDict } from '../i18n/translations';
import { POSTER_PLACEHOLDER, resolvePosterSrc } from '../utils/mediaArtwork';

interface DiscoverViewProps {
  language: LanguageCode;
  t: TranslationDict;
  requestHeaders: () => Record<string, string>;
  onSelectTitle: (type: MediaType, tmdbId: number) => void;
  /** Bumped by the parent after a wish is sent so "Ønsket" badges refresh. */
  refreshToken: number;
}

/** 'auto' = let the server pick the theme for the current season. */
type ThemeChoice = SeasonalTheme | null | 'auto';

const THEMES: Array<{ id: SeasonalTheme; Icon: React.FC<{ className?: string }> }> = [
  { id: 'christmas', Icon: Gift },
  { id: 'easter', Icon: Egg },
  { id: 'halloween', Icon: Ghost },
  { id: 'valentine', Icon: Heart },
  { id: 'summer', Icon: Sun },
];

function themeLabel(theme: SeasonalTheme, t: TranslationDict): string {
  return {
    christmas: t.themeChristmas,
    easter: t.themeEaster,
    halloween: t.themeHalloween,
    valentine: t.themeValentine,
    summer: t.themeSummer,
  }[theme];
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({ language, t, requestHeaders, onSelectTitle, refreshToken }) => {
  const [type, setType] = useState<MediaType>('movie');
  const [theme, setTheme] = useState<ThemeChoice>('auto');
  const [queryInput, setQueryInput] = useState('');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<DiscoverItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [configured, setConfigured] = useState(true);
  const [suggested, setSuggested] = useState<SeasonalTheme | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestSeq = useRef(0);
  // Set when the first ("auto") response tells us which theme the server picked,
  // so switching the chip to that theme does not trigger a second identical fetch.
  const skipNextFetch = useRef(false);
  const themeParam = theme === 'auto' ? 'auto' : theme || 'general';

  // Debounce the search box.
  useEffect(() => {
    const id = setTimeout(() => setQuery(queryInput.trim()), 400);
    return () => clearTimeout(id);
  }, [queryInput]);

  const fetchPage = async (pageToLoad: number, append: boolean) => {
    const seq = ++requestSeq.current;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        lang: language,
        page: String(pageToLoad),
        type,
        theme: themeParam,
        ...(query ? { q: query } : {}),
      });
      const res = await fetch(`/api/discover?${params.toString()}`, { headers: requestHeaders() });
      const body = (await res.json()) as DiscoverResponse & { error?: string };
      if (!res.ok) throw new Error(body.error || t.errorGeneric);
      if (seq !== requestSeq.current) return; // a newer request replaced this one
      setConfigured(body.configured);
      setSuggested(body.suggestedTheme);
      if (theme === 'auto' && !query) {
        skipNextFetch.current = true;
        setTheme(body.theme);
      }
      setItems((prev) => {
        if (!append) return body.items;
        const seen = new Set(prev.map((i) => `${i.type}-${i.tmdbId}`));
        return [...prev, ...body.items.filter((i) => !seen.has(`${i.type}-${i.tmdbId}`))];
      });
      setPage(body.page);
      setTotalPages(body.totalPages);
    } catch (err) {
      if (seq === requestSeq.current) setError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (skipNextFetch.current) {
      skipNextFetch.current = false;
      return;
    }
    void fetchPage(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, type, themeParam, query, refreshToken]);

  const selectTheme = (next: SeasonalTheme | null) => {
    setTheme((current) => (current === next ? null : next));
  };

  const activeTheme = theme === 'auto' ? null : theme;
  const searching = query !== '';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{t.discoverTitle}</h1>
          <p className="mt-1.5 text-sm text-slate-400">{t.discoverSubtitle}</p>
        </div>
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder={t.discoverSearchPlaceholder}
            className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#131924] pl-10 pr-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[var(--brand-primary)] focus:outline-none"
          />
          {queryInput && (
            <button
              type="button"
              aria-label={t.closeModal}
              onClick={() => setQueryInput('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {!configured ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] px-5 py-10 text-center text-sm text-slate-300">
          {t.discoverNotConfigured}
        </div>
      ) : (
        <>
          {searching ? (
            <p className="text-sm text-slate-300">{fill(t.searchResultsFor, { q: query })}</p>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTheme(null)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                    activeTheme === null
                      ? 'border-[var(--brand-primary)] bg-white/[0.06] text-white'
                      : 'border-white/[0.1] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.themeGeneral}
                </button>
                {THEMES.map(({ id, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={activeTheme === id}
                    onClick={() => selectTheme(id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                      activeTheme === id
                        ? 'border-[var(--brand-primary)] bg-white/[0.06] text-white'
                        : 'border-white/[0.1] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {themeLabel(id, t)}
                    {activeTheme === id && <X className="h-3 w-3 text-slate-400" />}
                  </button>
                ))}
                {activeTheme && activeTheme === suggested && (
                  <span className="text-[11px] text-slate-500">{t.themeAutoHint}</span>
                )}
              </div>
              <div className="flex items-center rounded-lg border border-white/[0.08] bg-[#131924] p-1 self-start">
                {(['movie', 'series'] as const).map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => setType(tp)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                      type === tp ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tp === 'movie' ? t.filterMovies : t.filterSeries}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">{error}</div>
          )}

          {items.length === 0 && loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="aspect-[2/3] rounded-xl border border-white/[0.06] bg-[#131924] animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 && !error ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#131924] px-5 py-10 text-center text-sm text-slate-400">
              {t.discoverEmpty}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {items.map((item) => (
                <button
                  key={`${item.type}-${item.tmdbId}`}
                  type="button"
                  onClick={() => onSelectTitle(item.type, item.tmdbId)}
                  className="group text-left space-y-2 cursor-pointer"
                >
                  <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-white/[0.08] bg-[#131924] transition-colors group-hover:border-white/25">
                    <img
                      src={resolvePosterSrc(undefined, item.posterUrl)}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        if (e.currentTarget.src !== POSTER_PLACEHOLDER) e.currentTarget.src = POSTER_PLACEHOLDER;
                      }}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    {item.requested && (
                      <span
                        className="absolute left-2 top-2 rounded-md px-2 py-0.5 text-[11px] font-bold"
                        style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
                      >
                        {t.requestedBadge}
                      </span>
                    )}
                    {item.rating ? (
                      <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-1.5 py-0.5 font-mono text-[11px] text-white tabular-nums">
                        <Star className="h-3 w-3 text-amber-300" />
                        {item.rating.toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                  <div className="px-0.5">
                    <p className="text-sm font-semibold text-white leading-snug line-clamp-2">{item.title}</p>
                    <p className="text-xs text-slate-400">
                      {item.year ?? ''}
                      {searching && ` · ${item.type === 'movie' ? t.movieLabel : t.seriesLabel}`}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {page < totalPages && items.length > 0 && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => void fetchPage(page + 1, true)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-[#131924] px-5 py-2.5 text-xs font-semibold text-white hover:border-white/25 cursor-pointer disabled:opacity-60"
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {t.loadMore}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

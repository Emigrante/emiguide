import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Clapperboard, MonitorPlay, RefreshCw } from 'lucide-react';
import type { LanguageCode, MediaType, UpcomingMovie, UpcomingResponse } from '../types';
import { fill, localeFor, type TranslationDict } from '../i18n/translations';
import { POSTER_PLACEHOLDER, resolvePosterSrc } from '../utils/mediaArtwork';

interface UpcomingViewProps {
  language: LanguageCode;
  t: TranslationDict;
  requestHeaders: () => Record<string, string>;
  onSelectTitle: (type: MediaType, tmdbId: number) => void;
}

/** Movies Radarr will download once they are released digitally. */
export const UpcomingView: React.FC<UpcomingViewProps> = ({ language, t, requestHeaders, onSelectTitle }) => {
  const [data, setData] = useState<UpcomingResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch(`/api/upcoming?lang=${language}`, { headers: requestHeaders() });
      const body = (await res.json()) as UpcomingResponse & { error?: string };
      if (!res.ok) throw new Error(body.error || t.errorGeneric);
      setData(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errorGeneric);
    }
  }, [language, requestHeaders, t.errorGeneric]);

  useEffect(() => {
    void load();
  }, [load]);

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(localeFor(language), { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));

  const sections: Array<{ id: string; heading: string; items: UpcomingMovie[]; showDigital: boolean }> = data
    ? [
        { id: 'unknown', heading: t.upcomingUnknownHeading, items: data.unknownDigital, showDigital: false },
        { id: 'later', heading: fill(t.upcomingLaterHeading, { days: data.guideDays }), items: data.laterDigital, showDigital: true },
        { id: 'waiting', heading: t.upcomingWaitingHeading, items: data.waiting, showDigital: true },
      ].filter((s) => s.items.length > 0)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{t.navUpcoming}</h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-400 leading-relaxed">{t.upcomingSubtitle}</p>
      </div>

      {data && data.warnings.length > 0 && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-100">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{data.warnings.join(' · ')}</span>
        </div>
      )}

      {error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-6 text-center text-sm text-red-200 space-y-3">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:bg-white/5 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t.retry}
          </button>
        </div>
      ) : !data ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-xl border border-white/[0.06] bg-[#131924] animate-pulse" />
          ))}
        </div>
      ) : !data.configured ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] px-5 py-10 text-center text-sm text-slate-300">
          {t.upcomingNotConfigured}
        </div>
      ) : sections.length === 0 ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] px-5 py-10 text-center text-sm text-slate-400">
          {t.upcomingEmpty}
        </div>
      ) : (
        sections.map((section) => (
          <section key={section.id} className="space-y-3">
            <h2 className="flex items-baseline gap-2 border-b border-white/[0.08] pb-2">
              <span className="font-display text-base font-semibold text-white">{section.heading}</span>
              <span className="ml-auto font-mono text-xs text-slate-500 tabular-nums">{section.items.length}</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {section.items.map((movie) => (
                <button
                  key={movie.tmdbId}
                  type="button"
                  onClick={() => onSelectTitle('movie', movie.tmdbId)}
                  className="group text-left space-y-2 cursor-pointer"
                >
                  <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-white/[0.08] bg-[#131924] transition-colors group-hover:border-white/25">
                    <img
                      src={resolvePosterSrc(undefined, movie.posterUrl)}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        if (e.currentTarget.src !== POSTER_PLACEHOLDER) e.currentTarget.src = POSTER_PLACEHOLDER;
                      }}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    {movie.qualities.includes('4k') && (
                      <span className="absolute right-2 top-2 rounded-md border border-violet-400/40 bg-violet-950/80 px-1.5 py-0.5 text-[11px] font-bold text-violet-200">
                        {t.quality4k}
                      </span>
                    )}
                  </div>
                  <div className="px-0.5 space-y-1">
                    <p className="text-sm font-semibold text-white leading-snug line-clamp-2">{movie.title}</p>
                    {movie.year ? <p className="text-xs text-slate-500">{movie.year}</p> : null}
                    {section.showDigital && movie.digitalRelease ? (
                      <p className="inline-flex items-center gap-1 text-xs font-medium text-sky-300">
                        <MonitorPlay className="h-3.5 w-3.5" />
                        {fill(t.upcomingDigital, { date: formatDate(movie.digitalRelease) })}
                      </p>
                    ) : null}
                    <p className={`flex items-center gap-1 text-xs ${movie.inCinemas ? 'text-slate-300' : 'text-slate-500'}`}>
                      <Clapperboard className="h-3.5 w-3.5 shrink-0" />
                      {movie.inCinemas ? fill(t.upcomingCinema, { date: formatDate(movie.inCinemas) }) : t.upcomingCinemaUnknown}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
};

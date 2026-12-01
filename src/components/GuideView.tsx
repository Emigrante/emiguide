import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CalendarDays, CheckCircle2, Disc3, Film, MonitorPlay, RefreshCw, Tv, XCircle } from 'lucide-react';
import type { EpisodeMarker, GuideItem, GuideResponse, LanguageCode, MediaType } from '../types';
import { clockOptions, fill, formatServerText, localeFor, type TranslationDict } from '../i18n/translations';
import { POSTER_PLACEHOLDER, resolvePosterSrc } from '../utils/mediaArtwork';

type GuideFilter = 'all' | 'movie' | 'series' | 'series_premiere' | 'season_premiere' | 'finale';

interface GuideViewProps {
  language: LanguageCode;
  serverName?: string;
  t: TranslationDict;
  requestHeaders: () => Record<string, string>;
  onSelectTitle: (type: MediaType, tmdbId: number) => void;
}

const FINALES: EpisodeMarker[] = ['season_finale', 'series_finale', 'midseason_finale'];

function markerLabel(marker: EpisodeMarker, t: TranslationDict): string {
  switch (marker) {
    case 'series_premiere':
      return t.markerSeriesPremiere;
    case 'season_premiere':
      return t.markerSeasonPremiere;
    case 'season_finale':
      return t.markerSeasonFinale;
    case 'series_finale':
      return t.markerSeriesFinale;
    default:
      return t.markerMidseasonFinale;
  }
}

function markerClass(marker: EpisodeMarker): string {
  if (marker === 'series_premiere' || marker === 'season_premiere') return 'border-[var(--brand-primary)]/50 text-[var(--brand-primary)] bg-[var(--brand-primary)]/10';
  if (marker === 'series_finale') return 'border-rose-400/40 text-rose-300 bg-rose-500/10';
  if (marker === 'season_finale') return 'border-sky-400/40 text-sky-300 bg-sky-500/10';
  return 'border-slate-400/30 text-slate-300 bg-white/[0.04]';
}

function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function episodeCode(item: GuideItem): string {
  return `S${String(item.seasonNumber ?? 0).padStart(2, '0')}E${String(item.episodeNumber ?? 0).padStart(2, '0')}`;
}

export const GuideView: React.FC<GuideViewProps> = ({ language, serverName, t, requestHeaders, onSelectTitle }) => {
  const [data, setData] = useState<GuideResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<GuideFilter>('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/guide?lang=${language}`, { headers: requestHeaders() });
      const body = (await res.json()) as GuideResponse & { error?: string };
      if (!res.ok) throw new Error(body.error || t.errorGeneric);
      setData(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setLoading(false);
    }
  }, [language, requestHeaders, t.errorGeneric]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const items = data?.items || [];
    return items.filter((item) => {
      switch (filter) {
        case 'movie':
          return item.type === 'movie';
        case 'series':
          return item.type === 'series';
        case 'series_premiere':
          return item.markers.includes('series_premiere');
        case 'season_premiere':
          return item.markers.includes('season_premiere');
        case 'finale':
          return item.markers.some((m) => FINALES.includes(m));
        default:
          return true;
      }
    });
  }, [data, filter]);

  const groups = useMemo(() => {
    const map = new Map<string, GuideItem[]>();
    for (const item of filtered) {
      const key = dayKey(item.date);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }
    return [...map.entries()];
  }, [filtered]);

  const locale = localeFor(language);
  const todayKey = dayKey(new Date().toISOString());
  const tomorrowKey = dayKey(new Date(Date.now() + 24 * 3600 * 1000).toISOString());
  const yesterdayKey = dayKey(new Date(Date.now() - 24 * 3600 * 1000).toISOString());

  // Open on today: the last two days are above it and reachable by scrolling up.
  const scrolledToToday = useRef(false);
  useEffect(() => {
    if (scrolledToToday.current || groups.length === 0) return;
    const target = groups.find(([key]) => key >= todayKey)?.[0];
    if (!target) return;
    scrolledToToday.current = true;
    const el = document.getElementById(`guide-day-${target}`);
    // Only scroll when there is something above today; otherwise the page header stays in view.
    if (el && groups[0][0] < target) el.scrollIntoView({ block: 'start' });
  }, [groups, todayKey]);

  const dayHeading = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const formatted = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
    if (key === todayKey) return { primary: t.guideToday, secondary: formatted };
    if (key === tomorrowKey) return { primary: t.guideTomorrow, secondary: formatted };
    if (key === yesterdayKey) return { primary: t.guideYesterday, secondary: formatted };
    return { primary: formatted.charAt(0).toUpperCase() + formatted.slice(1), secondary: '' };
  };

  const filters: Array<{ id: GuideFilter; label: string }> = [
    { id: 'all', label: t.filterAll },
    { id: 'movie', label: t.filterMovies },
    { id: 'series', label: t.filterSeries },
    { id: 'series_premiere', label: t.filterSeriesPremieres },
    { id: 'season_premiere', label: t.filterSeasonPremieres },
    { id: 'finale', label: t.filterFinales },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{formatServerText(t.guideHeading, serverName)}</h1>
          <p className="mt-1.5 text-sm text-slate-400">{fill(t.guideSubtitle, { days: data?.days ?? '…' })}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#131924] p-1">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filter === f.id ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {data?.demo && (
        <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-100">{t.guideDemoNotice}</div>
      )}
      {data && !data.configured && !data.demo && (
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] px-5 py-8 text-center text-sm text-slate-300">{t.guideNotConfigured}</div>
      )}
      {data && data.warnings.length > 0 && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-amber-100">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{data.warnings.join(' · ')}</span>
        </div>
      )}

      {loading && !data ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl border border-white/[0.06] bg-[#131924] animate-pulse" />
          ))}
        </div>
      ) : error ? (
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
      ) : data && (data.configured || data.demo) && groups.length === 0 ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] px-5 py-10 text-center text-sm text-slate-400">{t.guideEmpty}</div>
      ) : (
        <div className="space-y-8">
          {groups.map(([key, items]) => {
            const heading = dayHeading(key);
            return (
              <section key={key} id={`guide-day-${key}`} className={`space-y-3 scroll-mt-24 ${key < todayKey ? 'opacity-80' : ''}`}>
                <h2 className="flex items-baseline gap-2 border-b border-white/[0.08] pb-2">
                  <CalendarDays className="h-4 w-4 self-center" style={{ color: 'var(--brand-primary)' }} />
                  <span className="font-display text-base font-semibold text-white">{heading.primary}</span>
                  {heading.secondary && <span className="text-xs text-slate-400">{heading.secondary}</span>}
                  <span className="ml-auto font-mono text-xs text-slate-500 tabular-nums">{items.length}</span>
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {items.map((item) => (
                    <GuideRow key={item.id} item={item} t={t} locale={locale} onSelect={onSelectTitle} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

const GuideRow: React.FC<{
  item: GuideItem;
  t: TranslationDict;
  locale: string;
  onSelect: (type: MediaType, tmdbId: number) => void;
}> = ({ item, t, locale, onSelect }) => {
  const clickable = Boolean(item.tmdbId);
  const time =
    item.type === 'series' ? new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', ...clockOptions() }).format(new Date(item.date)) : null;

  return (
    <button
      type="button"
      disabled={!clickable}
      onClick={() => item.tmdbId && onSelect(item.type, item.tmdbId)}
      className="group flex w-full items-stretch gap-3.5 rounded-xl border border-white/[0.08] bg-[#131924] p-2.5 text-left transition-colors hover:border-white/20 disabled:cursor-default cursor-pointer"
    >
      <img
        src={resolvePosterSrc(item.posterKey || '', item.posterUrl)}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={(e) => {
          if (e.currentTarget.src !== POSTER_PLACEHOLDER) e.currentTarget.src = POSTER_PLACEHOLDER;
        }}
        className="h-[84px] w-14 shrink-0 rounded-md border border-white/10 object-cover bg-[#0B0F17]"
      />
      <div className="min-w-0 flex-1 space-y-1.5 py-0.5">
        <div className="flex items-start justify-between gap-2">
          <p className="font-display text-sm font-semibold text-white truncate">{item.title}</p>
          <span className="shrink-0 font-mono text-xs text-slate-400 tabular-nums">
            {time ?? (item.releaseKind === 'physical' ? <Disc3 className="h-3.5 w-3.5" /> : <MonitorPlay className="h-3.5 w-3.5" />)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 min-w-0">
          {item.type === 'series' ? <Tv className="h-3.5 w-3.5 shrink-0" /> : <Film className="h-3.5 w-3.5 shrink-0" />}
          {item.type === 'series' ? (
            <span className="truncate">
              <span className="font-mono text-slate-300">{episodeCode(item)}</span>
              {item.episodeTitle ? ` · ${item.episodeTitle}` : ''}
            </span>
          ) : (
            <span className="truncate">
              {item.releaseKind === 'physical' ? t.releasePhysical : t.releaseDigital}
              {item.year ? ` · ${item.year}` : ''}
            </span>
          )}
          {item.network && <span className="hidden sm:inline truncate text-slate-500">· {item.network}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <AvailabilityBadge item={item} t={t} locale={locale} />
          {item.markers.map((m) => (
            <span key={m} className={`rounded-md border px-1.5 py-0.5 text-[11px] font-semibold ${markerClass(m)}`}>
              {markerLabel(m, t)}
            </span>
          ))}
          {item.qualities.includes('4k') && (
            <span className="rounded-md border border-violet-400/40 bg-violet-500/10 px-1.5 py-0.5 text-[11px] font-bold text-violet-300">
              {t.quality4k}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};

/** Green with the arrival time when the file is on the server, red when it is missing. */
const AvailabilityBadge: React.FC<{ item: GuideItem; t: TranslationDict; locale: string }> = ({ item, t, locale }) => {
  if (item.downloaded) {
    const when = item.availableAt
      ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', ...clockOptions() }).format(
          new Date(item.availableAt)
        )
      : '';
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-2 py-1 text-[11px] font-semibold text-white">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
        {when ? fill(t.availableSince, { date: when }) : t.statusAvailable}
      </span>
    );
  }
  const released = new Date(item.date).getTime() <= Date.now();
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-red-700 px-2 py-1 text-[11px] font-semibold text-white">
      <XCircle className="h-3.5 w-3.5 shrink-0" />
      {released ? t.missingLabel : t.notYetAvailable}
    </span>
  );
};

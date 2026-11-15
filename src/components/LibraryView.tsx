import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Film, Plus, Search, Tv, XCircle } from 'lucide-react';
import type { LanguageCode, MediaItem, MediaRequest, PremiereType, UserAccount } from '../types';
import { formatLocalizedDateTime, formatServerText, type TranslationDict } from '../i18n/translations';
import { resolveBackdropSrc, resolvePosterSrc } from '../utils/mediaArtwork';

interface LibraryViewProps {
  media: MediaItem[];
  requests: MediaRequest[];
  currentUser: UserAccount | null;
  language: LanguageCode;
  serverName?: string;
  t: TranslationDict;
  onSelectMedia: (item: MediaItem) => void;
  onOpenAuthModal?: () => void;
  onOpenAdmin?: () => void;
  onAddDiscoverTitle: (payload: {
    title: string;
    type: 'movie' | 'series';
    year: number;
    overview: string;
    premiereType?: PremiereType;
  }) => Promise<void>;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  media,
  requests,
  currentUser,
  language,
  serverName,
  t,
  onSelectMedia,
  onOpenAuthModal,
  onOpenAdmin,
  onAddDiscoverTitle,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'movie' | 'series' | 'series_premiere' | 'season_premiere'>('all');
  const [availFilter, setAvailFilter] = useState<'all' | 'available' | 'unavailable'>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'movie' | 'series'>('movie');
  const [newPremiere, setNewPremiere] = useState<PremiereType>(null);
  const [newYear, setNewYear] = useState(new Date().getFullYear());
  const [newOverview, setNewOverview] = useState('');
  const [submittingNew, setSubmittingNew] = useState(false);

  const spotlight = useMemo(() => {
    return media.find((m) => m.availability === 'available' && m.backdropKey) || media.find((m) => m.availability === 'available') || media[0];
  }, [media]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return media.filter((item) => {
      if (typeFilter === 'movie' && item.type !== 'movie') return false;
      if (typeFilter === 'series' && item.type !== 'series') return false;
      if (typeFilter === 'series_premiere' && item.premiereType !== 'series_premiere') return false;
      if (typeFilter === 'season_premiere' && item.premiereType !== 'season_premiere') return false;
      if (availFilter !== 'all' && item.availability !== availFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.originalTitle || ''} ${item.genres.join(' ')} ${item.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [media, search, typeFilter, availFilter]);

  const movieRemaining = currentUser ? Math.max(0, currentUser.movieQuotaLimit - currentUser.movieQuotaUsed) : 0;
  const tvRemaining = currentUser ? Math.max(0, currentUser.tvQuotaLimit - currentUser.tvQuotaUsed) : 0;

  const handleCreateTitle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSubmittingNew(true);
    try {
      await onAddDiscoverTitle({
        title: newTitle.trim(),
        type: newType,
        year: newYear,
        overview: newOverview.trim(),
        premiereType: newType === 'series' ? newPremiere : null,
      });
      setNewTitle('');
      setNewOverview('');
      setNewPremiere(null);
      setShowAddForm(false);
    } finally {
      setSubmittingNew(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Cinematic Hero Spotlight */}
      {spotlight && (
        <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131924]">
          <div className="relative min-h-[300px] sm:min-h-[340px] flex flex-col justify-end p-6 sm:p-8 lg:p-10">
            <img
              src={resolveBackdropSrc(spotlight.backdropKey, spotlight.posterKey)}
              alt={spotlight.title}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F17] via-[#0B0F17]/75 to-[#0B0F17]/20" />

            <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <p
                  className="text-xs font-semibold tracking-wide"
                  style={{ color: 'var(--brand-primary)' }}
                >
                  {formatServerText(t.heroSpotlightLabel, serverName)}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
                  {spotlight.title}
                </h1>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="tabular-nums">{spotlight.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{spotlight.type === 'movie' ? t.movieLabel : t.seriesLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{spotlight.genres.join(', ')}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{spotlight.runtimeMinutes} min</span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed line-clamp-2 max-w-xl">
                  {spotlight.overview}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectMedia(spotlight)}
                    className="rounded-lg px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--brand-primary)',
                      color: 'var(--brand-contrast)',
                    }}
                  >
                    {t.heroViewDetails}
                  </button>
                  {spotlight.availableAt && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 tabular-nums">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      {t.heroAvailableSince}: {formatLocalizedDateTime(spotlight.availableAt, language)}
                    </span>
                  )}
                </div>
              </div>

              {/* Overseerr Quota Summary */}
              {currentUser && (
                <div className="grid grid-cols-2 gap-4 rounded-xl border border-white/[0.1] bg-[#0B0F17]/85 backdrop-blur-md p-4 shrink-0">
                  <div>
                    <p className="text-xs text-slate-400">{t.quotaMoviesRemaining}</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
                      {movieRemaining}{' '}
                      <span className="text-xs font-normal text-slate-400">
                        {t.quotaOf} {currentUser.movieQuotaLimit}
                      </span>
                    </p>
                  </div>
                  <div className="border-l border-white/[0.08] pl-4">
                    <p className="text-xs text-slate-400">{t.quotaSeriesRemaining}</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
                      {tvRemaining}{' '}
                      <span className="text-xs font-normal text-slate-400">
                        {t.quotaOf} {currentUser.tvQuotaLimit}
                      </span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Search & Filter Toolbar */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#131924] pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[var(--brand-primary)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Type & Premiere filter */}
          <div className="flex flex-wrap items-center rounded-lg border border-white/[0.08] bg-[#131924] p-1">
            {(
              [
                { id: 'all', label: t.filterAll },
                { id: 'movie', label: t.filterMovies },
                { id: 'series', label: t.filterSeries },
                { id: 'series_premiere', label: t.filterSeriesPremieres },
                { id: 'season_premiere', label: t.filterSeasonPremieres },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  typeFilter === tab.id ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Availability filter */}
          <div className="flex items-center rounded-lg border border-white/[0.08] bg-[#131924] p-1">
            {(
              [
                { id: 'all', label: t.filterAll },
                { id: 'available', label: t.filterAvailable },
                { id: 'unavailable', label: t.filterUnavailable },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAvailFilter(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  availFilter === tab.id ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {currentUser && (
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="flex h-10 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#131924] px-3.5 text-xs font-medium text-slate-200 hover:border-white/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" style={{ color: 'var(--brand-primary)' }} />
              <span>{t.addMissingTitle}</span>
            </button>
          )}
        </div>
      </section>

      {/* Optional Add Missing Title Inline Drawer */}
      {showAddForm && (
        <form
          onSubmit={handleCreateTitle}
          className="rounded-xl border border-white/[0.1] bg-[#131924] p-5 space-y-4"
        >
          <h3 className="font-display text-sm font-semibold text-white">{t.submitDiscoveryTitle}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-400 mb-1.5">{t.titleInputLabel}</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Dune: Messiah"
                className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Type</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as 'movie' | 'series')}
                className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white focus:border-[var(--brand-primary)] focus:outline-none"
              >
                <option value="movie">{t.movieLabel}</option>
                <option value="series">{t.seriesLabel}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">{t.yearInputLabel}</label>
              <input
                type="number"
                value={newYear}
                onChange={(e) => setNewYear(Number(e.target.value))}
                className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white font-mono tabular-nums focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">{t.overviewInputLabel}</label>
              <input
                type="text"
                value={newOverview}
                onChange={(e) => setNewOverview(e.target.value)}
                className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>
            {newType === 'series' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">{t.premiereMarkingLabel}</label>
                <select
                  value={newPremiere || ''}
                  onChange={(e) =>
                    setNewPremiere((e.target.value || null) as PremiereType)
                  }
                  className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0F17] px-3 text-sm text-white focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  <option value="">{t.noneOption}</option>
                  <option value="series_premiere">{t.labelSeriesPremiere}</option>
                  <option value="season_premiere">{t.labelSeasonPremiere}</option>
                </select>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-white/[0.1] px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.05] cursor-pointer"
            >
              {t.cancelButton}
            </button>
            <button
              type="submit"
              disabled={submittingNew}
              className="rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
            >
              {t.createTitleButton}
            </button>
          </div>
        </form>
      )}

      {/* Poster Grid */}
      {media.length === 0 ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] px-6 py-16 text-center space-y-4">
          <p className="font-display text-lg font-semibold text-white">
            {!currentUser
              ? t.plexAuthTitle
              : currentUser.role === 'admin'
              ? 'Koble til din egen Plex-server'
              : t.noMediaMatch}
          </p>
          <p className="mx-auto max-w-md text-xs text-slate-400 leading-relaxed">
            {!currentUser
              ? t.plexAuthDescription
              : currentUser.role === 'admin'
              ? 'Gå til Adminpanel for å velge din Plex-server, legge inn Overseerr/Sonarr/Radarr og synkronisere ditt eget mediebibliotek.'
              : t.noMediaMatch}
          </p>
          {!currentUser && onOpenAuthModal && (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="rounded-lg px-5 py-2.5 text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
            >
              {t.signInPlex}
            </button>
          )}
          {currentUser?.role === 'admin' && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="rounded-lg px-5 py-2.5 text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
            >
              {t.navAdmin}
            </button>
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] py-16 text-center">
          <p className="text-sm text-slate-400">{t.noMediaMatch}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {filtered.map((item) => {
            const isAvailable = item.availability === 'available';
            const activeRequest = requests.find((r) => r.mediaId === item.id && r.status !== 'declined');
            const posterSrc = resolvePosterSrc(item.posterKey, item.posterUrl);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMedia(item)}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#131924] text-left transition-transform duration-200 hover:-translate-y-0.5 hover:border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
              >
                {/* 3:4 Poster Image */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#0E141F]">
                  <img
                    src={posterSrc}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  {/* Subtle top scrim for media type icon only */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#131924] via-[#131924]/40 to-transparent" />
                </div>

                {/* Title & Unboxed Zero-Pill Metadata */}
                <div className="flex flex-1 flex-col justify-between px-3.5 pt-2.5 pb-3">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-white line-clamp-1">
                      {item.title}
                    </h3>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        {item.type === 'movie' ? (
                          <Film className="h-3 w-3 text-slate-400" />
                        ) : (
                          <Tv className="h-3 w-3 text-slate-400" />
                        )}
                        {item.type === 'movie' ? t.movieLabel : t.seriesLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.year}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.rating.toFixed(1)}</span>
                    </div>
                    {item.type === 'series' && item.premiereType && (
                      <p
                        className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold"
                        style={{
                          color:
                            item.premiereType === 'series_premiere'
                              ? 'var(--brand-primary)'
                              : 'var(--brand-accent)',
                        }}
                      >
                        <Calendar className="h-3 w-3 shrink-0" />
                        <span>
                          {item.premiereType === 'series_premiere'
                            ? t.labelSeriesPremiere
                            : t.labelSeasonPremiere}
                        </span>
                      </p>
                    )}
                  </div>
                  {activeRequest && !isAvailable && (
                    <p
                      className="mt-2 text-[11px] font-medium truncate"
                      style={{ color: 'var(--brand-primary)' }}
                    >
                      Overseerr #{activeRequest.overseerrRequestId} · {activeRequest.status}
                    </p>
                  )}
                </div>

                {/* Mandatory Bottom Status Banner: Green (Available + Date/Time) or Red (Unavailable) */}
                {isAvailable ? (
                  <div className="flex w-full items-center gap-2 bg-emerald-700 px-3.5 py-2.5 text-white">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-100" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold leading-tight">{t.statusAvailable}</p>
                      {item.availableAt && (
                        <p className="mt-0.5 truncate font-mono text-[11px] text-emerald-100/90 tabular-nums">
                          {formatLocalizedDateTime(item.availableAt, language)}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex w-full items-center gap-2 bg-red-700 px-3.5 py-2.5 text-white">
                    <XCircle className="h-4 w-4 shrink-0 text-red-100" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold leading-tight">{t.statusUnavailable}</p>
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

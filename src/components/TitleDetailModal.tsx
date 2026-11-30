import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Film, Loader2, Send, Star, Tv, X } from 'lucide-react';
import type { BootstrapPayload, LanguageCode, MediaRequest, MediaType, TitleDetails, UserAccount } from '../types';
import { formatServerText, type TranslationDict } from '../i18n/translations';
import { POSTER_PLACEHOLDER } from '../utils/mediaArtwork';

interface TitleDetailModalProps {
  type: MediaType;
  tmdbId: number;
  language: LanguageCode;
  serverName?: string;
  currentUser: UserAccount | null;
  capabilities: BootstrapPayload['capabilities'];
  t: TranslationDict;
  requestHeaders: () => Record<string, string>;
  onClose: () => void;
  onRequested: (request: MediaRequest, user?: UserAccount) => void;
  onOpenAuthModal: () => void;
}

function statusText(req: MediaRequest, t: TranslationDict): string {
  switch (req.status) {
    case 'approved':
      return t.statusApproved;
    case 'downloading':
      return t.statusDownloading;
    case 'available':
      return t.statusAvailable;
    default:
      return t.statusPending;
  }
}

export const TitleDetailModal: React.FC<TitleDetailModalProps> = ({
  type,
  tmdbId,
  language,
  serverName,
  currentUser,
  capabilities,
  t,
  requestHeaders,
  onClose,
  onRequested,
  onOpenAuthModal,
}) => {
  const [details, setDetails] = useState<TitleDetails | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedSeasons, setSelectedSeasons] = useState<number[]>([]);
  const [quality, setQuality] = useState<'hd' | '4k'>('hd');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setDetails(null);
    setLoadError(null);
    fetch(`/api/titles/${type}/${tmdbId}?lang=${language}`, { headers: requestHeaders() })
      .then(async (res) => {
        const body = (await res.json()) as TitleDetails & { error?: string };
        if (!res.ok) throw new Error(body.error || t.errorGeneric);
        if (cancelled) return;
        setDetails(body);
        setSelectedSeasons((body.seasons || []).map((s) => s.seasonNumber));
        // Default to standard quality unless there is no standard server or the movie is already there.
        const hdServer = type === 'movie' ? capabilities.radarr : capabilities.sonarr;
        setQuality(!hdServer || (type === 'movie' && body.onServer.hd) ? '4k' : 'hd');
      })
      .catch((err) => !cancelled && setLoadError(err instanceof Error ? err.message : t.errorGeneric));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, tmdbId, language, requestHeaders, t.errorGeneric]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const has4kServer = type === 'movie' ? capabilities.radarr4k : capabilities.sonarr4k;
  const hasHdServer = type === 'movie' ? capabilities.radarr : capabilities.sonarr;
  const remainingQuota = currentUser
    ? type === 'movie'
      ? Math.max(0, currentUser.movieQuotaLimit - currentUser.movieQuotaUsed)
      : Math.max(0, currentUser.tvQuotaLimit - currentUser.tvQuotaUsed)
    : 0;
  const totalQuota = currentUser ? (type === 'movie' ? currentUser.movieQuotaLimit : currentUser.tvQuotaLimit) : 0;
  const onServerInChosen = details ? details.onServer[quality] && type === 'movie' : false;
  // On the server in every quality this instance offers -> nothing left to wish for.
  const fullyOnServer = details
    ? (details.onServer.hd || details.onServer['4k']) &&
      (!hasHdServer || details.onServer.hd) &&
      (!has4kServer || details.onServer['4k'])
    : false;

  const toggleSeason = (n: number) =>
    setSelectedSeasons((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n].sort((a, b) => a - b)));

  const submit = async () => {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { ...requestHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ tmdbId, type, is4k: quality === '4k', seasons: type === 'series' ? selectedSeasons : undefined }),
      });
      const body = (await res.json()) as { request?: MediaRequest; user?: UserAccount; error?: string };
      if (!res.ok || !body.request) throw new Error(body.error || t.errorGeneric);
      setDetails((prev) => (prev ? { ...prev, existingRequest: body.request } : prev));
      onRequested(body.request, body.user);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/[0.1] bg-[#131924] shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="relative h-44 sm:h-60 w-full overflow-hidden bg-[#0B0F17]">
          {details?.backdropUrl && (
            <img src={details.backdropUrl} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover opacity-55" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#131924] via-[#131924]/50 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-black/60 text-white hover:bg-black/80 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!details ? (
          <div className="px-8 pb-10 -mt-8 relative text-center text-sm text-slate-300">
            {loadError ? <p className="text-red-300">{loadError}</p> : <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-400" />}
          </div>
        ) : (
          <div className="relative -mt-16 px-6 pb-6 sm:px-8 sm:pb-8">
            <div className="flex flex-col sm:flex-row gap-6">
              <img
                src={details.posterUrl || POSTER_PLACEHOLDER}
                alt=""
                referrerPolicy="no-referrer"
                className="h-48 w-32 sm:h-56 sm:w-[150px] shrink-0 rounded-xl border border-white/15 object-cover shadow-xl"
              />
              <div className="flex-1 pt-2 sm:pt-14 space-y-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white [text-wrap:balance]">{details.title}</h2>
                  {details.originalTitle && <p className="text-xs text-slate-400 mt-0.5">{details.originalTitle}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    {type === 'movie' ? <Film className="h-3.5 w-3.5" /> : <Tv className="h-3.5 w-3.5" />}
                    {type === 'movie' ? t.movieLabel : t.seriesLabel}
                  </span>
                  {details.year && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{details.year}</span>
                    </>
                  )}
                  {details.genres.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{details.genres.slice(0, 3).join(', ')}</span>
                    </>
                  )}
                  {details.runtimeMinutes && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{details.runtimeMinutes} min</span>
                    </>
                  )}
                  {details.rating ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Star className="h-3 w-3 text-amber-300" />
                        {details.rating.toFixed(1)}
                      </span>
                    </>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2">
                  {details.onServer.hd && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {formatServerText(t.alreadyOnServer, serverName)}
                    </span>
                  )}
                  {details.onServer['4k'] && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-3 py-1.5 text-xs font-semibold text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      4K
                    </span>
                  )}
                </div>
              </div>
            </div>

            {details.overview && (
              <div className="mt-6 space-y-2">
                <h3 className="font-display text-sm font-semibold text-slate-200">{t.synopsisHeading}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{details.overview}</p>
              </div>
            )}

            {!details.existingRequest && !fullyOnServer && currentUser && (
              <>
                {type === 'series' && details.seasons && details.seasons.length > 0 && (
                  <div className="mt-6 space-y-3">
                    <h3 className="font-display text-sm font-semibold text-slate-200">{t.selectSeasons}</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {details.seasons.map((s) => {
                        const checked = selectedSeasons.includes(s.seasonNumber);
                        return (
                          <label
                            key={s.seasonNumber}
                            className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs cursor-pointer transition-colors ${
                              checked ? 'border-[var(--brand-primary)] bg-white/[0.04]' : 'border-white/[0.08] bg-[#0B0F17]'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleSeason(s.seasonNumber)}
                                className="h-4 w-4 accent-[var(--brand-primary)]"
                              />
                              <span className="font-medium text-white">
                                {t.seasonLabel} {s.seasonNumber}
                              </span>
                            </span>
                            <span className="font-mono text-slate-400 tabular-nums">{s.episodeCount}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {has4kServer && (
                  <div className="mt-6 space-y-2">
                    <h3 className="font-display text-sm font-semibold text-slate-200">{t.qualityLabel}</h3>
                    <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#0B0F17] p-1">
                      {(['hd', '4k'] as const).map((q) => {
                        const disabled = (q === 'hd' && !hasHdServer) || (type === 'movie' && details.onServer[q]);
                        return (
                          <button
                            key={q}
                            type="button"
                            disabled={disabled}
                            onClick={() => setQuality(q)}
                            className={`rounded-md px-4 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                              quality === q ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {q === 'hd' ? t.qualityStandard : t.quality4k}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
              {currentUser ? (
                <div className="text-xs text-slate-300">
                  <span>{type === 'movie' ? t.quotaMoviesRemaining : t.quotaSeriesRemaining}: </span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {remainingQuota} {t.quotaOf} {totalQuota}
                  </span>
                </div>
              ) : (
                <div className="text-xs text-slate-400">{t.plexAuthDescription}</div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3">
                {submitError && <span className="text-xs text-red-400">{submitError}</span>}
                {!currentUser ? (
                  <button
                    type="button"
                    onClick={onOpenAuthModal}
                    className="rounded-lg px-5 py-2.5 text-xs font-semibold cursor-pointer"
                    style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
                  >
                    {t.signInPlex}
                  </button>
                ) : details.existingRequest ? (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold"
                    style={{ color: 'var(--brand-primary)' }}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {t.requestAlreadySent} · {statusText(details.existingRequest, t)}
                    {details.existingRequest.is4k ? ' · 4K' : ''}
                  </span>
                ) : fullyOnServer ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    {formatServerText(t.alreadyOnServer, serverName)}
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={
                      submitting ||
                      remainingQuota <= 0 ||
                      onServerInChosen ||
                      (type === 'series' && selectedSeasons.length === 0) ||
                      (quality === 'hd' ? !hasHdServer : !has4kServer)
                    }
                    onClick={() => void submit()}
                    className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-45 cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
                  >
                    {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                    <span>
                      {remainingQuota <= 0 ? t.requestQuotaExhausted : t.requestAction}
                      {quality === '4k' ? ' · 4K' : ''}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

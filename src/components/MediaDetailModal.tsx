import React, { useState } from 'react';
import { Calendar, CheckCircle2, Film, Send, Tv, X, XCircle } from 'lucide-react';
import type { LanguageCode, MediaItem, MediaRequest, UserAccount } from '../types';
import { formatLocalizedDateTime, formatServerText, type TranslationDict } from '../i18n/translations';
import { resolveBackdropSrc, resolvePosterSrc } from '../utils/mediaArtwork';

interface MediaDetailModalProps {
  item: MediaItem;
  existingRequest?: MediaRequest;
  currentUser: UserAccount | null;
  language: LanguageCode;
  serverName?: string;
  t: TranslationDict;
  onClose: () => void;
  onSubmitRequest: (mediaId: string, seasons?: number[]) => Promise<void>;
  onOpenAuthModal: () => void;
}

export const MediaDetailModal: React.FC<MediaDetailModalProps> = ({
  item,
  existingRequest,
  currentUser,
  language,
  serverName,
  t,
  onClose,
  onSubmitRequest,
  onOpenAuthModal,
}) => {
  const [selectedSeasons, setSelectedSeasons] = useState<number[]>(
    item.seasons?.map((s) => s.seasonNumber) || [1]
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isAvailable = item.availability === 'available';
  const remainingQuota = currentUser
    ? item.type === 'movie'
      ? Math.max(0, currentUser.movieQuotaLimit - currentUser.movieQuotaUsed)
      : Math.max(0, currentUser.tvQuotaLimit - currentUser.tvQuotaUsed)
    : 0;
  const totalQuota = currentUser
    ? item.type === 'movie'
      ? currentUser.movieQuotaLimit
      : currentUser.tvQuotaLimit
    : 0;

  const toggleSeason = (num: number) => {
    setSelectedSeasons((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const handleRequest = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onSubmitRequest(item.id, item.type === 'series' ? selectedSeasons : undefined);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/[0.1] bg-[#131924] shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Backdrop header */}
        <div className="relative h-52 sm:h-64 w-full overflow-hidden bg-[#0B0F17]">
          <img
            src={resolveBackdropSrc(item.backdropKey, item.posterKey)}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-55"
          />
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

        {/* Content body */}
        <div className="relative -mt-16 px-6 pb-6 sm:px-8 sm:pb-8">
          <div className="flex flex-col sm:flex-row gap-6">
            <img
              src={resolvePosterSrc(item.posterKey, item.posterUrl)}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="h-48 w-32 sm:h-56 sm:w-38 shrink-0 rounded-xl border border-white/15 object-cover shadow-xl"
            />

            <div className="flex-1 pt-2 sm:pt-14 space-y-3">
              <h2 className="font-display text-2xl font-bold text-white [text-wrap:balance]">
                {item.title}
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1">
                  {item.type === 'movie' ? <Film className="h-3.5 w-3.5" /> : <Tv className="h-3.5 w-3.5" />}
                  {item.type === 'movie' ? t.movieLabel : t.seriesLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{item.year}</span>
                <span aria-hidden="true">·</span>
                <span>{item.genres.join(', ')}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{item.runtimeMinutes} min</span>
                {item.qualityProfile && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{item.qualityProfile}</span>
                  </>
                )}
              </div>

              {item.type === 'series' && item.premiereType && (
                <div
                  className="inline-flex items-center gap-1.5 text-xs font-semibold"
                  style={{ color: 'var(--brand-primary)' }}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  <span>
                    {item.premiereType === 'series_premiere'
                      ? t.labelSeriesPremiere
                      : t.labelSeasonPremiere}
                  </span>
                  {item.premiereDate && (
                    <span className="font-mono text-slate-300 font-normal tabular-nums">
                      · {formatLocalizedDateTime(item.premiereDate, language)}
                    </span>
                  )}
                </div>
              )}

              {/* Explicit Green/Red Availability Banner */}
              {isAvailable ? (
                <div className="flex items-center gap-2.5 rounded-lg bg-emerald-700 px-3.5 py-2.5 text-white">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span className="text-xs font-semibold">{t.statusAvailable}</span>
                  {item.availableAt && (
                    <span className="font-mono text-xs text-emerald-100 tabular-nums">
                      · {t.availableAtPrefix}: {formatLocalizedDateTime(item.availableAt, language)}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2.5 rounded-lg bg-red-700 px-3.5 py-2.5 text-white">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span className="text-xs font-semibold">{t.statusUnavailable}</span>
                </div>
              )}
            </div>
          </div>

          {/* Overview */}
          <div className="mt-6 space-y-2">
            <h3 className="font-display text-sm font-semibold text-slate-200">{t.synopsisHeading}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{item.overview}</p>
          </div>

          {/* Series seasons list */}
          {item.type === 'series' && item.seasons && item.seasons.length > 0 && (
            <div className="mt-6 space-y-3">
              <h3 className="font-display text-sm font-semibold text-slate-200">{t.selectSeasons}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {item.seasons.map((season) => {
                  const checked = selectedSeasons.includes(season.seasonNumber);
                  return (
                    <label
                      key={season.seasonNumber}
                      className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs cursor-pointer transition-colors ${
                        checked
                          ? 'border-[var(--brand-primary)] bg-white/[0.04]'
                          : 'border-white/[0.08] bg-[#0B0F17]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          disabled={isAvailable}
                          checked={checked}
                          onChange={() => toggleSeason(season.seasonNumber)}
                          className="h-4 w-4 accent-[var(--brand-primary)]"
                        />
                        <span className="font-medium text-white">
                          {t.seasonLabel} {season.seasonNumber}
                        </span>
                      </div>
                      <span className="font-mono text-slate-400 tabular-nums">
                        {season.availableEpisodes}/{season.episodeCount} {t.episodesLabel}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Footer with Overseerr Quota */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
            {currentUser ? (
              <div className="text-xs text-slate-300">
                <span>
                  {item.type === 'movie' ? t.quotaMoviesRemaining : t.quotaSeriesRemaining}:{' '}
                </span>
                <span className="font-mono font-semibold text-white tabular-nums">
                  {remainingQuota} {t.quotaOf} {totalQuota}
                </span>
              </div>
            ) : (
              <div className="text-xs text-slate-400">{t.plexAuthDescription}</div>
            )}

            <div className="flex items-center gap-3">
              {errorMsg && <span className="text-xs text-red-400">{errorMsg}</span>}
              {!currentUser ? (
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="rounded-lg px-5 py-2.5 text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
                >
                  {t.signInPlex}
                </button>
              ) : isAvailable ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  {formatServerText(t.alreadyInLibrary, serverName)}
                </span>
              ) : existingRequest ? (
                <span
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold"
                  style={{ color: 'var(--brand-primary)' }}
                >
                  {t.requestAlreadySent} (#{existingRequest.overseerrRequestId})
                </span>
              ) : (
                <button
                  type="button"
                  disabled={submitting || remainingQuota <= 0}
                  onClick={handleRequest}
                  className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-45 cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: 'var(--brand-primary)', color: 'var(--brand-contrast)' }}
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {remainingQuota <= 0 ? t.requestQuotaExhausted : t.requestViaOverseerr}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

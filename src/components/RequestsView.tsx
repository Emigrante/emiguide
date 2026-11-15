import React from 'react';
import { Bell, Check, CheckCircle2, Clock, Download, XCircle } from 'lucide-react';
import type {
  AppNotification,
  LanguageCode,
  MediaRequest,
  RequestStatus,
  UserAccount,
} from '../types';
import { formatLocalizedDateTime, type TranslationDict } from '../i18n/translations';
import { resolvePosterSrc } from '../utils/mediaArtwork';

interface RequestsViewProps {
  requests: MediaRequest[];
  notifications: AppNotification[];
  currentUser: UserAccount | null;
  language: LanguageCode;
  t: TranslationDict;
  onUpdateRequestStatus: (requestId: string, status: RequestStatus) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
}

export const RequestsView: React.FC<RequestsViewProps> = ({
  requests,
  notifications,
  currentUser,
  language,
  t,
  onUpdateRequestStatus,
  onMarkAllRead,
}) => {
  const movieLeft = currentUser ? Math.max(0, currentUser.movieQuotaLimit - currentUser.movieQuotaUsed) : 0;
  const tvLeft = currentUser ? Math.max(0, currentUser.tvQuotaLimit - currentUser.tvQuotaUsed) : 0;
  const isAdmin = currentUser?.role === 'admin';

  const getStatusLabel = (status: RequestStatus) => {
    switch (status) {
      case 'available':
        return { label: t.statusAvailable, color: 'text-emerald-400', Icon: CheckCircle2 };
      case 'approved':
        return { label: t.statusApproved, color: 'text-sky-400', Icon: Check };
      case 'downloading':
        return { label: t.statusDownloading, color: 'text-amber-400', Icon: Download };
      case 'declined':
        return { label: t.statusDeclined, color: 'text-red-400', Icon: XCircle };
      default:
        return { label: t.statusPending, color: 'text-slate-300', Icon: Clock };
    }
  };

  return (
    <div className="space-y-8">
      {/* Header + Overseerr Quota Strip */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{t.requestsPageTitle}</h1>
          <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">{t.requestsPageSubtitle}</p>
        </div>

        {currentUser && (
          <div className="grid grid-cols-2 gap-4 rounded-xl border border-white/[0.08] bg-[#131924] px-5 py-3.5 shrink-0">
            <div>
              <p className="text-xs text-slate-400">{t.quotaMoviesRemaining}</p>
              <p className="mt-0.5 font-mono text-lg font-semibold text-white tabular-nums">
                {movieLeft} <span className="text-xs font-normal text-slate-400">{t.quotaOf} {currentUser.movieQuotaLimit}</span>
              </p>
            </div>
            <div className="border-l border-white/[0.08] pl-4">
              <p className="text-xs text-slate-400">{t.quotaSeriesRemaining}</p>
              <p className="mt-0.5 font-mono text-lg font-semibold text-white tabular-nums">
                {tvLeft} <span className="text-xs font-normal text-slate-400">{t.quotaOf} {currentUser.tvQuotaLimit}</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Main Split: Requests List + Notification History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Requests List (2 cols) */}
        <div className="lg:col-span-2 rounded-xl border border-white/[0.08] bg-[#131924] overflow-hidden">
          {requests.length === 0 ? (
            <div className="py-14 text-center text-sm text-slate-400">{t.noRequests}</div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {requests.map((req) => {
                const { label, color, Icon } = getStatusLabel(req.status);
                return (
                  <div
                    key={req.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={resolvePosterSrc(req.posterKey, req.posterUrl)}
                        alt={req.mediaTitle}
                        referrerPolicy="no-referrer"
                        className="h-16 w-12 shrink-0 rounded-md object-cover border border-white/10"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-semibold text-white truncate">
                          {req.mediaTitle}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                          <span>{req.mediaType === 'movie' ? t.movieLabel : t.seriesLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{req.year}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">Overseerr #{req.overseerrRequestId}</span>
                          <span aria-hidden="true">·</span>
                          <span>{req.username}</span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${color}`}>
                            <Icon className="h-3.5 w-3.5" />
                            {label}
                          </span>
                          <span className="text-xs text-slate-500 font-mono tabular-nums">
                            {formatLocalizedDateTime(req.availableAt || req.updatedAt, language)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {isAdmin && req.status !== 'available' && (
                      <div className="flex items-center gap-2 shrink-0">
                        {req.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => void onUpdateRequestStatus(req.id, 'approved')}
                            className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20 cursor-pointer whitespace-nowrap"
                          >
                            {t.approveAction}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void onUpdateRequestStatus(req.id, 'available')}
                          className="rounded-lg border border-emerald-500/30 bg-emerald-600/20 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-600/30 cursor-pointer whitespace-nowrap"
                        >
                          {t.markAvailableAction}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Notifications Panel (1 col) */}
        <div className="rounded-xl border border-white/[0.08] bg-[#131924] overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3.5">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4" style={{ color: 'var(--brand-primary)' }} />
              <h2 className="font-display text-sm font-semibold text-white">{t.notificationsTitle}</h2>
            </div>
            {notifications.some((n) => !n.read) && (
              <button
                type="button"
                onClick={() => void onMarkAllRead()}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--brand-primary)' }}
              >
                {t.markAllRead}
              </button>
            )}
          </div>
          <div className="divide-y divide-white/[0.06] max-h-[480px] overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="py-10 px-4 text-center text-xs text-slate-400">{t.noNotifications}</p>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className={`p-4 space-y-1.5 ${n.read ? 'opacity-65' : 'bg-white/[0.02]'}`}>
                  <p className="text-xs font-medium text-slate-100 leading-relaxed">{n.message}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-mono tabular-nums">
                      {formatLocalizedDateTime(n.createdAt, language)}
                    </span>
                    <span className="font-mono">{n.channels.join(' · ')}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { AlertTriangle, Bell, Check, CheckCircle2, Clock, Download, Loader2, XCircle } from 'lucide-react';
import type { AppNotification, LanguageCode, MediaRequest, RequestStatus, UserAccount } from '../types';
import { fill, formatLocalizedDateTime, type TranslationDict } from '../i18n/translations';
import { resolvePosterSrc } from '../utils/mediaArtwork';
import { quotaDisplay } from '../utils/quota';
import { DeclineDialog } from './DeclineDialog';
import { RequestDialog, type ApproveChoice } from './RequestDialog';
import { SupportCard } from './SupportCard';

/** Wishes that wait for the admin: not handled yet, or failed in Sonarr/Radarr. */
export const isWaitingForAdmin = (r: MediaRequest) => r.status === 'pending' || r.status === 'failed';

interface RequestsViewProps {
  /** own: the signed-in user's wishes. others: admin only, the wishes of everyone else. */
  mode: 'own' | 'others';
  requests: MediaRequest[];
  notifications: AppNotification[];
  currentUser: UserAccount | null;
  language: LanguageCode;
  t: TranslationDict;
  onUpdateRequestStatus: (
    requestId: string,
    status: Extract<RequestStatus, 'approved' | 'available' | 'declined'>,
    choice?: ApproveChoice | { reason?: string }
  ) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  requestHeaders: () => Record<string, string>;
}

export const RequestsView: React.FC<RequestsViewProps> = ({
  mode,
  requests,
  notifications,
  currentUser,
  language,
  t,
  onUpdateRequestStatus,
  onMarkAllRead,
  requestHeaders,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  // The wish shown in the dialog (title info, seasons and, for the admin, the approve form).
  const [opened, setOpened] = useState<MediaRequest | null>(null);
  // The wish the admin is declining (asks for an optional reason).
  const [declining, setDeclining] = useState<MediaRequest | null>(null);
  const isAdmin = currentUser?.role === 'admin';
  const isOthers = mode === 'others';
  const waitingCount = requests.filter(isWaitingForAdmin).length;
  // Users' wishes open on those waiting for the admin, when there are any.
  const [filter, setFilter] = useState<'waiting' | 'all'>(() => (isOthers && waitingCount > 0 ? 'waiting' : 'all'));
  const shown = isOthers && filter === 'waiting' ? requests.filter(isWaitingForAdmin) : requests;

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
      case 'failed':
        return { label: t.statusFailed, color: 'text-red-400', Icon: AlertTriangle };
      default:
        return { label: t.statusPending, color: 'text-slate-300', Icon: Clock };
    }
  };

  const act = async (id: string, status: 'approved' | 'available' | 'declined', choice?: ApproveChoice | { reason?: string }) => {
    setBusyId(id);
    try {
      await onUpdateRequestStatus(id, status, choice);
    } finally {
      setBusyId(null);
    }
  };

  const actionButton = (req: MediaRequest, status: 'approved' | 'available' | 'declined', label: string, tone: string) => (
    <button
      type="button"
      disabled={busyId === req.id}
      onClick={() => (status === 'approved' ? setOpened(req) : status === 'declined' ? setDeclining(req) : void act(req.id, status))}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap disabled:opacity-50 ${tone}`}
    >
      {busyId === req.id && status === 'approved' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {label}
    </button>
  );

  return (
    <div className="space-y-8">
      {opened && (
        <RequestDialog
          request={opened}
          language={language}
          t={t}
          canDecide={isAdmin && isWaitingForAdmin(opened)}
          showUser={isOthers || opened.userId !== currentUser?.id}
          requestHeaders={requestHeaders}
          onClose={() => setOpened(null)}
          onApprove={async (choice) => {
            const req = opened;
            setOpened(null);
            await act(req.id, 'approved', choice);
          }}
          onDecline={async () => {
            const req = opened;
            setOpened(null);
            setDeclining(req);
          }}
        />
      )}
      {declining && (
        <DeclineDialog
          request={declining}
          t={t}
          onCancel={() => setDeclining(null)}
          onDecline={async (reason) => {
            const req = declining;
            setDeclining(null);
            await act(req.id, 'declined', { reason });
          }}
        />
      )}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {isOthers ? t.userRequestsPageTitle : t.requestsPageTitle}
          </h1>
          <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
            {isOthers ? t.userRequestsPageSubtitle : t.requestsPageSubtitle}
          </p>
        </div>

        {isOthers && (
          <div className="flex gap-1 rounded-xl border border-white/[0.08] bg-[#131924] p-1 shrink-0" role="tablist">
            {(
              [
                ['waiting', t.userRequestsFilterWaiting, waitingCount],
                ['all', t.userRequestsFilterAll, requests.length],
              ] as const
            ).map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={filter === id}
                onClick={() => setFilter(id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  filter === id ? 'bg-white/[0.08] text-white' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {label} <span className="ml-1 font-mono tabular-nums text-slate-400">{count}</span>
              </button>
            ))}
          </div>
        )}

        {currentUser && !isOthers && (
          <div className="grid grid-cols-2 gap-4 rounded-xl border border-white/[0.08] bg-[#131924] px-5 py-3.5 shrink-0">
            {(['movie', 'series'] as const).map((type) => {
              const q = quotaDisplay(currentUser, type, t);
              return (
                <div key={type} className={type === 'series' ? 'border-l border-white/[0.08] pl-4' : ''}>
                  <p className="text-xs text-slate-400">{type === 'movie' ? t.quotaMoviesRemaining : t.quotaSeriesRemaining}</p>
                  <p className="mt-0.5 font-mono text-lg font-semibold text-white tabular-nums">
                    {q.main} {q.tail && <span className="text-xs font-normal text-slate-400">{q.tail}</span>}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 rounded-xl border border-white/[0.08] bg-[#131924] overflow-hidden">
          {shown.length === 0 ? (
            <div className="py-14 text-center text-sm text-slate-400">
              {!isOthers ? t.noRequests : filter === 'waiting' ? t.noUserRequestsWaiting : t.noUserRequests}
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {shown.map((req) => {
                const { label, color, Icon } = getStatusLabel(req.status);
                return (
                  <div
                    key={req.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 hover:bg-white/[0.02] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => setOpened(req)}
                      title={t.wishOpenDetails}
                      className="group flex items-center gap-4 min-w-0 text-left cursor-pointer"
                    >
                      <img
                        src={resolvePosterSrc(req.posterKey, req.posterUrl)}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-16 w-11 shrink-0 rounded-md object-cover border border-white/10"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-semibold text-white truncate group-hover:underline">{req.mediaTitle}</h3>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                          <span>{req.mediaType === 'movie' ? t.movieLabel : t.seriesLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{req.year}</span>
                          {req.is4k && (
                            <span className="rounded border border-violet-400/40 bg-violet-500/10 px-1 text-[10px] font-bold text-violet-300">
                              4K
                            </span>
                          )}
                          {req.mediaType === 'series' && req.requestedSeasons && req.requestedSeasons.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {t.seasonLabel} {req.requestedSeasons.join(', ')}
                              </span>
                            </>
                          )}
                          {isOthers && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-slate-300">{req.username}</span>
                            </>
                          )}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${color}`}>
                            <Icon className="h-3.5 w-3.5" />
                            {label}
                          </span>
                          <span className="text-xs text-slate-500 font-mono tabular-nums">
                            {formatLocalizedDateTime(req.availableAt || req.updatedAt, language)}
                          </span>
                        </div>
                        {req.status === 'failed' && req.statusMessage && (
                          <p className="mt-1 text-xs text-red-300/90">{req.statusMessage}</p>
                        )}
                        {req.status === 'declined' && req.declineReason && (
                          <p className="mt-1 text-xs text-red-300/90 break-words">{fill(t.declineReasonShown, { reason: req.declineReason })}</p>
                        )}
                      </div>
                    </button>

                    {isAdmin && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {(req.status === 'pending' || req.status === 'failed') && (
                          <>
                            {actionButton(
                              req,
                              'approved',
                              req.status === 'failed' ? t.retryAction : t.approveAction,
                              'border-sky-500/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20'
                            )}
                            {actionButton(req, 'declined', t.declineAction, 'border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20')}
                          </>
                        )}
                        {(req.status === 'approved' || req.status === 'downloading') &&
                          actionButton(
                            req,
                            'available',
                            t.markAvailableAction,
                            'border-emerald-500/30 bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30'
                          )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-6">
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
                      <span className="font-mono tabular-nums">{formatLocalizedDateTime(n.createdAt, language)}</span>
                      <span className="font-mono">{n.channels.join(' · ')}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <SupportCard t={t} />
        </div>
      </div>
    </div>
  );
};

import type { MediaType, QuotaPeriod, QuotaSetting, RequestPermissions, UserAccount } from '../types';
import type { TranslationDict } from '../i18n/translations';

export function periodLabel(period: QuotaPeriod, t: TranslationDict): string {
  return { day: t.quotaPerDay, week: t.quotaPerWeek, month: t.quotaPerMonth, year: t.quotaPerYear }[period];
}

export function userQuota(user: UserAccount, type: MediaType): { quota: QuotaSetting; used: number } {
  return type === 'movie'
    ? { quota: user.movieQuota, used: user.movieQuotaUsed }
    : { quota: user.tvQuota, used: user.tvQuotaUsed };
}

/** Remaining wishes, or Infinity when unlimited. */
export function remainingQuota(user: UserAccount, type: MediaType): number {
  const { quota, used } = userQuota(user, type);
  return quota.unlimited ? Infinity : Math.max(0, quota.limit - used);
}

/** Main number and the "of 5 per month" tail, e.g. { main: '3', tail: 'av 5 per måned' }. */
export function quotaDisplay(user: UserAccount, type: MediaType, t: TranslationDict): { main: string; tail: string } {
  const { quota } = userQuota(user, type);
  if (quota.unlimited) return { main: t.quotaUnlimited, tail: '' };
  return { main: String(remainingQuota(user, type)), tail: `${t.quotaOf} ${quota.limit} ${periodLabel(quota.period, t)}` };
}

export function hasPermission(user: UserAccount, type: MediaType, is4k: boolean): boolean {
  const key: keyof RequestPermissions = type === 'movie' ? (is4k ? 'movie4k' : 'movie') : is4k ? 'series4k' : 'series';
  return Boolean(user.permissions?.[key]);
}

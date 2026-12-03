import { decryptSecret } from './crypto.ts';
import { HttpError, cached, fetchWithTimeout } from './http.ts';
import { isEndpointReady, type StoredDatabase } from './store.ts';
import { trSystem } from './i18n.ts';
import { APP_INFO } from './version.ts';
import type { TmdbKind } from '../src/utils/discoverFilters.ts';

/**
 * Trakt (trakt.tv): what its users watch and add to their collections. Used for the "Most watched" and
 * "Most downloaded" lists on "Add a wish". Needs a free Client ID from trakt.tv → Settings → Your API Apps.
 */
const TRAKT_BASE = 'https://api.trakt.tv';
const HOUR = 60 * 60 * 1000;

export function isTraktReady(db: StoredDatabase): boolean {
  return isEndpointReady(db.integrations.trakt, false);
}

async function traktFetch(db: StoredDatabase, path: string, params: Record<string, string | number | undefined> = {}) {
  const clientId = decryptSecret(db.integrations.trakt.secretEncrypted);
  if (!clientId) throw new HttpError(trSystem('apiKeyMissing'), 400);
  const url = new URL(`${TRAKT_BASE}${path}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
  }
  const res = await fetchWithTimeout(url.toString(), {
    headers: {
      'Content-Type': 'application/json',
      'trakt-api-version': '2',
      'trakt-api-key': clientId,
      // Trakt turns away requests without a User-Agent.
      'User-Agent': `Guiderr/${APP_INFO.version || '1'}`,
    },
  });
  if (res.status === 401 || res.status === 403) throw new HttpError(trSystem('traktWrongKey'), 401);
  if (!res.ok) throw new HttpError(trSystem('traktHttp', { status: res.status, path }), res.status);
  return res;
}

export async function testTrakt(db: StoredDatabase): Promise<{ ok: boolean; message: string }> {
  try {
    await traktFetch(db, '/genres/movies');
    return { ok: true, message: trSystem('connectedTo', { name: 'Trakt' }) };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : trSystem('connectionError') };
  }
}

export type TraktList = 'watched' | 'collected';

interface TraktItem {
  movie?: { ids?: { tmdb?: number | null } };
  show?: { ids?: { tmdb?: number | null } };
}

/**
 * TMDB ids for one page of a weekly Trakt list: the titles Trakt users watched the most ("watched"),
 * or added to their collections the most ("collected"). Genre and original languages narrow the list.
 */
export function traktListIds(
  db: StoredDatabase,
  kind: TmdbKind,
  list: TraktList,
  opts: { page: number; genres?: string; languages?: string }
): Promise<{ ids: number[]; totalPages: number }> {
  const key = `trakt:${list}:${kind}:${opts.genres || '-'}:${opts.languages || '-'}:${opts.page}`;
  return cached(key, 3 * HOUR, async () => {
    const res = await traktFetch(db, `/${kind === 'movie' ? 'movies' : 'shows'}/${list}/weekly`, {
      page: opts.page,
      limit: 20,
      genres: opts.genres,
      languages: opts.languages,
    });
    const body = (await res.json()) as TraktItem[];
    const ids = body
      .map((item) => (kind === 'movie' ? item.movie : item.show)?.ids?.tmdb)
      .filter((id): id is number => typeof id === 'number' && id > 0);
    const totalPages = Number(res.headers.get('x-pagination-page-count')) || opts.page;
    return { ids, totalPages: Math.min(totalPages, 50) };
  });
}

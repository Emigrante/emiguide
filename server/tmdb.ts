import type { DiscoverItem, LanguageCode, MediaType, SeasonalTheme, TitleDetails } from '../src/types.ts';
import { decryptSecret } from './crypto.ts';
import { HttpError, cached, fetchWithTimeout, mapLimit } from './http.ts';
import { isEndpointReady, type StoredDatabase } from './store.ts';
import { trSystem } from './i18n.ts';

const TMDB_BASE = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';
const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

/** TMDB request language per UI language. */
const TMDB_LANGUAGE: Record<LanguageCode, string> = {
  no: 'no-NO',
  sv: 'sv-SE',
  da: 'da-DK',
  fi: 'fi-FI',
  en: 'en-US',
};

/** ISO 639-1 codes to look for in TMDB translations, best match first. Norwegian exists as both "no" and "nb". */
const TRANSLATION_CODES: Record<LanguageCode, string[]> = {
  no: ['no', 'nb'],
  sv: ['sv'],
  da: ['da'],
  fi: ['fi'],
  en: ['en'],
};

const THEME_KEYWORDS: Record<SeasonalTheme, string> = {
  christmas: 'christmas',
  easter: 'easter',
  halloween: 'halloween',
  valentine: "valentine's day",
  summer: 'summer',
};

export function isTmdbReady(db: StoredDatabase): boolean {
  return isEndpointReady(db.integrations.tmdb, false);
}

export function posterUrl(path?: string | null, size = 'w342'): string | undefined {
  return path ? `${IMAGE_BASE}/${size}${path}` : undefined;
}

async function tmdbFetch<T>(db: StoredDatabase, path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const key = decryptSecret(db.integrations.tmdb.secretEncrypted);
  if (!key) throw new HttpError(trSystem('tmdbKeyMissing'), 400);
  const url = new URL(`${TMDB_BASE}${path}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
  }
  // v4 "API Read Access Token" is a JWT used as bearer token; the short v3 key goes in the query string.
  const isBearer = key.startsWith('eyJ');
  if (!isBearer) url.searchParams.set('api_key', key);
  const res = await fetchWithTimeout(url.toString(), {
    headers: { Accept: 'application/json', ...(isBearer ? { Authorization: `Bearer ${key}` } : {}) },
  });
  if (res.status === 401) throw new HttpError(trSystem('tmdbWrongKey'), 401);
  if (!res.ok) throw new HttpError(trSystem('tmdbHttp', { status: res.status, path }), res.status);
  return (await res.json()) as T;
}

export async function testTmdb(db: StoredDatabase): Promise<{ ok: boolean; message: string }> {
  try {
    await tmdbFetch(db, '/configuration');
    return { ok: true, message: trSystem('connectedTo', { name: 'TMDB' }) };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : trSystem('connectionError') };
  }
}

// --- Translations -----------------------------------------------------------

interface TmdbTranslation {
  iso_639_1: string;
  iso_3166_1: string;
  data: { title?: string; name?: string; overview?: string };
}

/** Whether a title was made in the chosen language (then its original title *is* the local title). */
export function isOriginalLanguage(originalLanguage: string | undefined, lang: LanguageCode): boolean {
  return Boolean(originalLanguage) && TRANSLATION_CODES[lang].includes(originalLanguage!);
}

/**
 * Languages a reader of `lang` understands well enough that the original title beats an English one.
 * Norwegian, Swedish and Danish are mutually intelligible, so a Swedish film without a Norwegian title
 * is shown with its Swedish title rather than the English one.
 */
const READABLE_LANGUAGES: Record<LanguageCode, string[]> = {
  no: ['sv', 'da'],
  sv: ['no', 'nb', 'nn', 'da'],
  da: ['no', 'nb', 'nn', 'sv'],
  fi: [],
  en: [],
};

function isReadableOriginal(originalLanguage: string | undefined, lang: LanguageCode): boolean {
  return isOriginalLanguage(originalLanguage, lang) || READABLE_LANGUAGES[lang].includes(originalLanguage || '');
}

/**
 * Picks the official title and overview for the language.
 * Order: a translation in that language → the original title when the title was made in that language
 * (TMDB has no separate translation then, e.g. «Norges dummeste») → English → whatever TMDB returned.
 */
function pickLocalized(
  lang: LanguageCode,
  translations: TmdbTranslation[] | undefined,
  fallback: { title: string; overview?: string },
  original: { language?: string; title: string; overview?: string }
): { title: string; overview?: string } {
  const list = translations || [];
  const find = (codes: string[], field: 'title' | 'overview') => {
    for (const code of codes) {
      const matches = list.filter((t) => t.iso_639_1 === code);
      // Prefer the country variant that matches the language (e.g. no-NO over no-XX).
      const preferred = matches.find((t) => t.iso_3166_1 === TMDB_LANGUAGE[lang].split('-')[1]) || matches[0];
      const value = field === 'title' ? preferred?.data.title || preferred?.data.name : preferred?.data.overview;
      if (value && value.trim()) return value.trim();
    }
    return undefined;
  };
  const own = TRANSLATION_CODES[lang];
  const english = lang === 'en' ? [] : ['en'];
  // Made in this language, or in one the reader understands (Scandinavian): the original title wins over English.
  const madeInLanguage = isReadableOriginal(original.language, lang);
  return {
    title:
      find(own, 'title') ||
      (madeInLanguage && original.title ? original.title : undefined) ||
      find(english, 'title') ||
      fallback.title,
    overview:
      find(own, 'overview') ||
      (madeInLanguage && original.overview ? original.overview : undefined) ||
      find(english, 'overview') ||
      fallback.overview,
  };
}

// --- Details ----------------------------------------------------------------

interface TmdbDetails {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  original_language?: string;
  overview?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  genres?: Array<{ id: number; name: string }>;
  runtime?: number;
  episode_run_time?: number[];
  vote_average?: number;
  status?: string;
  number_of_seasons?: number;
  seasons?: Array<{ season_number: number; episode_count: number; name?: string; air_date?: string }>;
  external_ids?: { tvdb_id?: number | null };
  translations?: { translations: TmdbTranslation[] };
}

export type LocalizedDetails = Omit<TitleDetails, 'onServer' | 'existingRequest' | 'serverSeasons' | 'requestedSeasons'> & { numberOfSeasons?: number };

export function getDetails(db: StoredDatabase, type: MediaType, tmdbId: number, lang: LanguageCode): Promise<LocalizedDetails> {
  const kind = type === 'movie' ? 'movie' : 'tv';
  return cached(`tmdb:details:${kind}:${tmdbId}:${lang}`, DAY, async () => {
    const d = await tmdbFetch<TmdbDetails>(db, `/${kind}/${tmdbId}`, {
      language: TMDB_LANGUAGE[lang],
      append_to_response: 'translations,external_ids',
    });
    const original = d.original_title || d.original_name || '';
    // The overview in the original language is the translation entry for that language, if any.
    const originalEntry = d.translations?.translations.find((t) => t.iso_639_1 === d.original_language);
    const localized = pickLocalized(
      lang,
      d.translations?.translations,
      { title: d.title || d.name || original, overview: d.overview },
      { language: d.original_language, title: original, overview: originalEntry?.data.overview }
    );
    const date = d.release_date || d.first_air_date;
    const runtime = d.runtime || d.episode_run_time?.[0];
    return {
      tmdbId: d.id,
      tvdbId: d.external_ids?.tvdb_id || undefined,
      type,
      title: localized.title,
      originalTitle: original && original !== localized.title ? original : undefined,
      year: date ? Number(date.slice(0, 4)) : undefined,
      releaseDate: date || undefined,
      overview: localized.overview,
      posterUrl: posterUrl(d.poster_path),
      backdropUrl: posterUrl(d.backdrop_path, 'w1280'),
      genres: (d.genres || []).map((g) => g.name),
      runtimeMinutes: runtime || undefined,
      rating: d.vote_average ? Math.round(d.vote_average * 10) / 10 : undefined,
      status: d.status,
      numberOfSeasons: d.number_of_seasons,
      seasons: d.seasons
        ?.filter((s) => s.season_number > 0)
        .map((s) => ({ seasonNumber: s.season_number, episodeCount: s.episode_count, name: s.name, airDate: s.air_date })),
    };
  });
}

/** TMDB id for a TVDB id (Sonarr v3 series do not carry a TMDB id). */
export function findTvByTvdb(db: StoredDatabase, tvdbId: number): Promise<number | null> {
  return cached(`tmdb:find:tvdb:${tvdbId}`, 7 * DAY, async () => {
    const r = await tmdbFetch<{ tv_results?: Array<{ id: number }> }>(db, `/find/${tvdbId}`, {
      external_source: 'tvdb_id',
    });
    return r.tv_results?.[0]?.id ?? null;
  });
}

export interface SeasonEpisode {
  episodeNumber: number;
  name?: string;
  episodeType?: string;
}

export function getSeasonEpisodes(
  db: StoredDatabase,
  tvId: number,
  seasonNumber: number,
  lang: LanguageCode
): Promise<SeasonEpisode[]> {
  return cached(`tmdb:season:${tvId}:${seasonNumber}:${lang}`, 6 * HOUR, async () => {
    const r = await tmdbFetch<{ episodes?: Array<{ episode_number: number; name?: string; episode_type?: string }> }>(
      db,
      `/tv/${tvId}/season/${seasonNumber}`,
      { language: TMDB_LANGUAGE[lang] }
    );
    return (r.episodes || []).map((e) => ({ episodeNumber: e.episode_number, name: e.name, episodeType: e.episode_type }));
  });
}

// --- Lists ------------------------------------------------------------------

interface TmdbListResult {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  original_language?: string;
  overview?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  adult?: boolean;
}

interface TmdbList {
  page: number;
  total_pages: number;
  results: TmdbListResult[];
}

function toDiscoverItem(r: TmdbListResult, type: MediaType, lang: LanguageCode): DiscoverItem {
  const date = r.release_date || r.first_air_date;
  const original0 = r.original_title || r.original_name;
  // Made in the chosen language: the original title is the local title (TMDB may return English otherwise).
  const title = (isOriginalLanguage(r.original_language, lang) && original0) || r.title || r.name || original0 || '';
  const original = r.original_title || r.original_name;
  return {
    tmdbId: r.id,
    type,
    title,
    originalTitle: original && original !== title ? original : undefined,
    year: date ? Number(date.slice(0, 4)) : undefined,
    overview: r.overview,
    posterUrl: posterUrl(r.poster_path),
    backdropUrl: posterUrl(r.backdrop_path, 'w780'),
    rating: r.vote_average ? Math.round(r.vote_average * 10) / 10 : undefined,
  };
}

/**
 * List endpoints only return a title in the requested language, falling back to the original title.
 * For titles without a translation in that exact language code, look at the full translation list
 * (Norwegian Bokmål, then English) so a Korean show does not show up with a Korean title.
 */
async function improveTitles(db: StoredDatabase, items: DiscoverItem[], raw: TmdbListResult[], lang: LanguageCode) {
  const targets = items.filter((item, i) => {
    const r = raw[i];
    const untranslated = !item.originalTitle; // title equals original title
    if (isOriginalLanguage(r.original_language, lang)) return false; // already the local title
    // Lists may fall back to English; for Scandinavian originals look up the proper title.
    return untranslated || READABLE_LANGUAGES[lang].includes(r.original_language || '');
  });
  await mapLimit(targets, 6, async (item) => {
    try {
      const d = await getDetails(db, item.type, item.tmdbId, lang);
      if (d.title && d.title !== item.title) {
        item.title = d.title;
        item.originalTitle = d.originalTitle;
      }
      if (!item.overview && d.overview) item.overview = d.overview;
    } catch {
      // keep the list title
    }
  });
}

function resolveKeywordId(db: StoredDatabase, theme: SeasonalTheme): Promise<number | null> {
  const name = THEME_KEYWORDS[theme];
  return cached(`tmdb:keyword:${theme}`, 7 * DAY, async () => {
    const r = await tmdbFetch<{ results?: Array<{ id: number; name: string }> }>(db, '/search/keyword', { query: name });
    const results = r.results || [];
    return (results.find((k) => k.name.toLowerCase() === name) || results[0])?.id ?? null;
  });
}

/** Original languages counted as Nordic: Norwegian, Swedish and Danish. */
export const NORDIC_LANGUAGES = ['no', 'nb', 'nn', 'sv', 'da'];

function fetchList(
  db: StoredDatabase,
  kind: 'movie' | 'tv',
  theme: SeasonalTheme | null,
  page: number,
  lang: LanguageCode,
  nordic: boolean
): Promise<TmdbList> {
  const language = TMDB_LANGUAGE[lang];
  const key = `tmdb:list:${kind}:${theme || 'general'}:${nordic ? 'nordic' : 'all'}:${page}:${lang}`;
  return cached(key, 3 * HOUR, async () => {
    const keywordId = theme ? await resolveKeywordId(db, theme) : null;
    if (keywordId || nordic) {
      return tmdbFetch<TmdbList>(db, `/discover/${kind}`, {
        ...(keywordId ? { with_keywords: keywordId } : {}),
        // TMDB treats "|" as OR.
        ...(nordic ? { with_original_language: 'no|sv|da' } : {}),
        sort_by: 'popularity.desc',
        include_adult: 'false',
        // Nordic titles have far fewer votes; keep the bar low so they are not filtered away.
        'vote_count.gte': nordic ? 2 : 10,
        page,
        language,
      });
    }
    return tmdbFetch<TmdbList>(db, `/trending/${kind}/week`, { page, language });
  });
}

/** Popular titles; `type: 'all'` mixes movies and series (alternating, both sorted by popularity). */
export async function discoverTitles(
  db: StoredDatabase,
  opts: { type: MediaType | 'all'; theme: SeasonalTheme | null; page: number; lang: LanguageCode; nordic?: boolean }
): Promise<{ items: DiscoverItem[]; page: number; totalPages: number }> {
  const kinds: Array<'movie' | 'tv'> = opts.type === 'all' ? ['movie', 'tv'] : [opts.type === 'movie' ? 'movie' : 'tv'];
  const lists = await Promise.all(kinds.map((k) => fetchList(db, k, opts.theme, opts.page, opts.lang, Boolean(opts.nordic))));
  const perKind = lists.map((list, i) => {
    const type: MediaType = kinds[i] === 'movie' ? 'movie' : 'series';
    const raw = list.results.filter((r) => !r.adult);
    return { raw, items: raw.map((r) => toDiscoverItem(r, type, opts.lang)) };
  });
  // Interleave movie, series, movie, series … so "Alle" shows both from the top.
  const raw: TmdbListResult[] = [];
  const items: DiscoverItem[] = [];
  const longest = Math.max(...perKind.map((p) => p.items.length));
  for (let i = 0; i < longest; i++) {
    for (const p of perKind) {
      if (p.items[i]) {
        items.push(p.items[i]);
        raw.push(p.raw[i]);
      }
    }
  }
  await improveTitles(db, items, raw, opts.lang);
  const totalPages = Math.min(500, Math.max(...lists.map((l) => l.total_pages)));
  return { items, page: opts.page, totalPages };
}

export async function searchTitles(
  db: StoredDatabase,
  query: string,
  page: number,
  lang: LanguageCode,
  nordic = false
): Promise<{ items: DiscoverItem[]; page: number; totalPages: number }> {
  const list = await tmdbFetch<TmdbList>(db, '/search/multi', {
    query,
    page,
    include_adult: 'false',
    language: TMDB_LANGUAGE[lang],
  });
  const raw = list.results.filter(
    (r) =>
      (r.media_type === 'movie' || r.media_type === 'tv') &&
      !r.adult &&
      (!nordic || NORDIC_LANGUAGES.includes(r.original_language || ''))
  );
  const items = raw.map((r) => toDiscoverItem(r, r.media_type === 'movie' ? 'movie' : 'series', lang));
  await improveTitles(db, items, raw, lang);
  return { items, page: list.page, totalPages: Math.min(list.total_pages, 500) };
}

// --- Seasonal themes --------------------------------------------------------

/** Gregorian Easter Sunday (anonymous Gregorian algorithm). */
function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** The holiday/season a date belongs to, or null for "general". */
export function seasonalThemeFor(date: Date): SeasonalTheme | null {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

  if ((m === 11 && d >= 15) || m === 12) return 'christmas';
  const easter = easterSunday(date.getFullYear()).getTime();
  if (today >= easter - 21 * DAY && today <= easter + 1 * DAY) return 'easter';
  if (m === 10) return 'halloween';
  if (m === 2 && d <= 14) return 'valentine';
  if ((m === 6 && d >= 15) || m === 7 || (m === 8 && d <= 15)) return 'summer';
  return null;
}

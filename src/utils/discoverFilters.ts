/**
 * Top lists and genres for "Add a wish". Shared by the page (which choices to show) and the server
 * (how to ask TMDB). Kept free of other imports so the server can load it on its own.
 */

/** TMDB kinds: movies and TV series. */
export type TmdbKind = 'movie' | 'tv';

export type DiscoverList = 'trending' | 'popular' | 'top_rated' | 'now_playing' | 'box_office' | 'on_the_air';

/** Order shown on the page, and which kinds each list has. */
export const DISCOVER_LISTS: Array<{ id: DiscoverList; kinds: TmdbKind[]; cinema?: boolean }> = [
  { id: 'trending', kinds: ['movie', 'tv'] },
  { id: 'popular', kinds: ['movie', 'tv'] },
  { id: 'top_rated', kinds: ['movie', 'tv'] },
  { id: 'now_playing', kinds: ['movie'], cinema: true },
  { id: 'box_office', kinds: ['movie'], cinema: true },
  { id: 'on_the_air', kinds: ['tv'] },
];

export type DiscoverGenre =
  | 'action'
  | 'adventure'
  | 'comedy'
  | 'drama'
  | 'crime'
  | 'thriller'
  | 'horror'
  | 'scifi'
  | 'fantasy'
  | 'mystery'
  | 'romance'
  | 'family'
  | 'animation'
  | 'anime'
  | 'documentary'
  | 'reality'
  | 'history'
  | 'war'
  | 'western'
  | 'music'
  | 'talk'
  | 'soap';

/**
 * TMDB genre ids per kind ("|" means either). TMDB has different genres for movies and series, so a genre
 * that only exists for one kind (horror for movies, reality for series) shows only that kind.
 */
export const DISCOVER_GENRES: Array<{ id: DiscoverGenre; movie?: string; tv?: string; originalLanguage?: string }> = [
  { id: 'action', movie: '28', tv: '10759' },
  { id: 'adventure', movie: '12', tv: '10759' },
  { id: 'comedy', movie: '35', tv: '35' },
  { id: 'drama', movie: '18', tv: '18' },
  { id: 'crime', movie: '80', tv: '80' },
  { id: 'thriller', movie: '53' },
  { id: 'horror', movie: '27' },
  { id: 'scifi', movie: '878', tv: '10765' },
  { id: 'fantasy', movie: '14', tv: '10765' },
  { id: 'mystery', movie: '9648', tv: '9648' },
  { id: 'romance', movie: '10749' },
  { id: 'family', movie: '10751', tv: '10751|10762' },
  { id: 'animation', movie: '16', tv: '16' },
  { id: 'anime', movie: '16', tv: '16', originalLanguage: 'ja' },
  { id: 'documentary', movie: '99', tv: '99' },
  { id: 'reality', tv: '10764' },
  { id: 'history', movie: '36' },
  { id: 'war', movie: '10752', tv: '10768' },
  { id: 'western', movie: '37', tv: '37' },
  { id: 'music', movie: '10402' },
  { id: 'talk', tv: '10767' },
  { id: 'soap', tv: '10766' },
];

export function findList(id: string | null | undefined) {
  return DISCOVER_LISTS.find((l) => l.id === id);
}

export function findGenre(id: string | null | undefined) {
  return DISCOVER_GENRES.find((g) => g.id === id);
}

/** Kinds a genre covers. */
export function genreKinds(genre: (typeof DISCOVER_GENRES)[number]): TmdbKind[] {
  return [...(genre.movie ? (['movie'] as const) : []), ...(genre.tv ? (['tv'] as const) : [])];
}

/** A streaming service in the user's country, as offered by TMDB (data from JustWatch). */
export interface StreamingProvider {
  id: number;
  name: string;
  logoUrl?: string;
}

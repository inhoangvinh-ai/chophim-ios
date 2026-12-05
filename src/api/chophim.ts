import { apiGet, type Query } from './client';
import type {
  AppVersionResponse,
  HomeResponse,
  ListResponse,
  MovieDetailResponse,
  SearchResponse,
} from '@/types/models';

/**
 * Public (unauthenticated) endpoints of the Chophim backend.
 * Everything here was verified against the live API — see docs/api-reference.md.
 */

/** Home feed: hero carousel + curated sections. */
export function getHome(): Promise<HomeResponse> {
  return apiGet<HomeResponse>('/api/tv/home');
}

/** Full movie detail, including every episode server. */
export function getMovieDetail(slug: string): Promise<MovieDetailResponse> {
  return apiGet<MovieDetailResponse>(`/api/tv/movie/${encodeURIComponent(slug)}`);
}

/** Curated list (e.g. phim-chieu-rap, phim-bo). Paginated 16 per page by the backend. */
export function getList(slug: string, page = 1): Promise<ListResponse> {
  return apiGet<ListResponse>(`/api/tv/list/${encodeURIComponent(slug)}`, { page });
}

export type FilterParams = {
  /** Genre slug (backend calls this `genres`, e.g. "hanh-dong"). */
  genres?: string;
  /** Country slug (e.g. "han-quoc", "au-my"). */
  country?: string;
  year?: string | number;
  /** single | series | tvshows */
  type?: string;
  page?: number;
  limit?: number;
};

/** Filter/catalog endpoint. Returns 16-24 items per page. */
export function getFilter(params: FilterParams): Promise<ListResponse> {
  return apiGet<ListResponse>('/api/tv/filter', params as Query);
}

/** Fuzzy search. `items` is a subset of Movie. */
export function searchMovies(query: string): Promise<SearchResponse> {
  return apiGet<SearchResponse>('/api/search/movies', { q: query });
}

/** Android-specific update endpoint — kept because it is public and useful for diagnostics. */
export function getAppVersion(): Promise<AppVersionResponse> {
  return apiGet<AppVersionResponse>('/api/tv/app-version');
}

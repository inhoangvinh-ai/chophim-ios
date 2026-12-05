import { useSyncExternalStore } from 'react';

import { readStoredValue, writeStoredValue } from '@/store/storage';
import type { Movie } from '@/types/models';

/**
 * Local-only library: favorites and watch history.
 * The backend has user endpoints, but they require the TV pairing/token flow,
 * which is intentionally not wired up yet. This store keeps the app useful
 * without an account and is easy to sync later.
 */

export interface HistoryEntry {
  movie: Movie;
  serverName: string;
  episodeName: string;
  episodeSlug: string;
  linkM3u8: string;
  subtitleUrl?: string | null;
  subtitleLabel?: string | null;
  position: number;
  duration: number;
  updatedAt: number;
}

const FAVORITES_KEY = 'chophim.favorites.v1';
const HISTORY_KEY = 'chophim.history.v1';
const RECENT_SEARCHES_KEY = 'chophim.searches.v1';
const HISTORY_LIMIT = 80;
const SEARCHES_LIMIT = 8;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = readStoredValue(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    // Web/dev environments without SQLite still get an in-memory library.
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    writeStoredValue(key, JSON.stringify(value));
  } catch {
    // Ignore persistence errors; the current session still works.
  }
}

let favorites: Movie[] = readJson<Movie[]>(FAVORITES_KEY, []);
let history: HistoryEntry[] = readJson<HistoryEntry[]>(HISTORY_KEY, []);
let recentSearches: string[] = readJson<string[]>(RECENT_SEARCHES_KEY, []);
let version = 0;
const listeners = new Set<() => void>();

function notify() {
  version += 1;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getVersion() {
  return version;
}

export function getFavorites(): Movie[] {
  return favorites;
}

export function getHistory(): HistoryEntry[] {
  return history;
}

export function getRecentSearches(): string[] {
  return recentSearches;
}

export function pushRecentSearch(query: string) {
  const value = query.trim();
  if (!value) return;
  const lower = value.toLowerCase();
  recentSearches = [
    value,
    ...recentSearches.filter((item) => item.toLowerCase() !== lower),
  ].slice(0, SEARCHES_LIMIT);
  writeJson(RECENT_SEARCHES_KEY, recentSearches);
  notify();
}

export function clearRecentSearches() {
  recentSearches = [];
  writeJson(RECENT_SEARCHES_KEY, recentSearches);
  notify();
}

export function isFavorite(slug: string): boolean {
  return favorites.some((movie) => movie.slug === slug);
}

/** Returns the new favorite state. */
export function toggleFavorite(movie: Movie): boolean {
  const exists = isFavorite(movie.slug);
  favorites = exists
    ? favorites.filter((entry) => entry.slug !== movie.slug)
    : [movie, ...favorites.filter((entry) => entry.slug !== movie.slug)];
  writeJson(FAVORITES_KEY, favorites);
  notify();
  return !exists;
}

export function removeFavorite(slug: string) {
  if (!isFavorite(slug)) return;
  favorites = favorites.filter((movie) => movie.slug !== slug);
  writeJson(FAVORITES_KEY, favorites);
  notify();
}

export function clearFavorites() {
  favorites = [];
  writeJson(FAVORITES_KEY, favorites);
  notify();
}

export function getHistoryForMovie(slug: string): HistoryEntry | undefined {
  return history.find((entry) => entry.movie.slug === slug);
}

/** Upsert an entry and move it to the top of the continue-watching row. */
export function recordHistory(entry: HistoryEntry) {
  const sameEpisode = (item: HistoryEntry) =>
    item.movie.slug === entry.movie.slug &&
    item.serverName === entry.serverName &&
    item.episodeSlug === entry.episodeSlug;

  history = [entry, ...history.filter((item) => !sameEpisode(item))].slice(0, HISTORY_LIMIT);
  writeJson(HISTORY_KEY, history);
  notify();
}

export function removeHistory(slug: string) {
  history = history.filter((entry) => entry.movie.slug !== slug);
  writeJson(HISTORY_KEY, history);
  notify();
}

export function clearHistory() {
  history = [];
  writeJson(HISTORY_KEY, history);
  notify();
}

/**
 * Subscribe a component to favorites/history changes.
 * Call after the hook to read getFavorites()/getHistory().
 */
export function useLibrary() {
  useSyncExternalStore(subscribe, getVersion, getVersion);
  return { favorites, history, recentSearches };
}

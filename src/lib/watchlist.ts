import { readJson, writeJson } from './storage';

const WATCHLIST_KEY = 'ua.watchlist';

export function loadWatchlist(): string[] {
  const stored = readJson<unknown>(WATCHLIST_KEY, []);
  if (!Array.isArray(stored)) {
    return [];
  }
  return stored.filter((item): item is string => typeof item === 'string');
}

export function toggleWatchlist(slug: string): string[] {
  const current = loadWatchlist();
  const index = current.indexOf(slug);
  const updated =
    index === -1 ? [...current, slug] : current.filter((s) => s !== slug);
  writeJson(WATCHLIST_KEY, updated);
  return updated;
}

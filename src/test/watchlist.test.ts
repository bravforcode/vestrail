import { describe, it, expect, afterEach } from 'vitest';
import { loadWatchlist, toggleWatchlist } from '../lib/watchlist';

afterEach(() => {
  localStorage.clear();
});

describe('watchlist persistence', () => {
  it('adds and removes a slug and writes the list to ua.watchlist', () => {
    expect(toggleWatchlist('arbitrum')).toEqual(['arbitrum']);
    expect(JSON.parse(localStorage.getItem('ua.watchlist') ?? '[]')).toEqual(['arbitrum']);
    expect(toggleWatchlist('arbitrum')).toEqual([]);
    expect(loadWatchlist()).toEqual([]);
  });

  it('keeps only string entries when the stored list is mixed', () => {
    localStorage.setItem('ua.watchlist', JSON.stringify(['sui', 42, null]));
    expect(loadWatchlist()).toEqual(['sui']);
  });

  it('returns an empty list when the stored value is not an array', () => {
    localStorage.setItem('ua.watchlist', '{"a":1}');
    expect(loadWatchlist()).toEqual([]);
  });
});

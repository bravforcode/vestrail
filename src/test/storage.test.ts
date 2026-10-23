import { describe, it, expect, vi, afterEach } from 'vitest';
import { readJson, writeJson } from '../lib/storage';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('storage helpers', () => {
  it('round-trips a JSON value', () => {
    expect(writeJson('ua.test', { a: 1 })).toBe(true);
    expect(readJson('ua.test', null)).toEqual({ a: 1 });
  });

  it('returns the fallback for corrupt JSON', () => {
    localStorage.setItem('ua.test', '{not json');
    expect(readJson('ua.test', ['x'])).toEqual(['x']);
  });

  it('returns the fallback when reading storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(readJson('ua.test', 'fallback')).toBe('fallback');
  });

  it('reports false instead of throwing when a write fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(writeJson('ua.test', 1)).toBe(false);
  });
});

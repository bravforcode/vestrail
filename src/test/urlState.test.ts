import { describe, it, expect } from 'vitest';
import { parseUrlParam, parseNumericParam, computeUpdatedParams, omitDefaults } from '../lib/urlState';

describe('urlState helpers', () => {
  it('falls back to default value when parameter is missing', () => {
    const params = new URLSearchParams('');
    const val = parseUrlParam(params, 'category', ['DeFi', 'AI'] as const, 'DeFi');
    expect(val).toBe('DeFi');
  });

  it('falls back to default value when parameter is not in allowed list', () => {
    const params = new URLSearchParams('category=InvalidCategory');
    const val = parseUrlParam(params, 'category', ['DeFi', 'AI'] as const, 'DeFi');
    expect(val).toBe('DeFi');
  });

  it('returns valid parameter value when in allowed list', () => {
    const params = new URLSearchParams('category=AI');
    const val = parseUrlParam(params, 'category', ['DeFi', 'AI'] as const, 'DeFi');
    expect(val).toBe('AI');
  });

  it('falls back to default for invalid numeric parameters', () => {
    const params1 = new URLSearchParams('page=not-a-number');
    expect(parseNumericParam(params1, 'page', 1)).toBe(1);

    const params2 = new URLSearchParams('page=-5');
    expect(parseNumericParam(params2, 'page', 1, 1, 100)).toBe(1);

    const params3 = new URLSearchParams('page=500');
    expect(parseNumericParam(params3, 'page', 1, 1, 100)).toBe(1);

    const params4 = new URLSearchParams('page=4');
    expect(parseNumericParam(params4, 'page', 1, 1, 100)).toBe(4);
  });

  it('resets page to 1 when a filter changes', () => {
    const current = new URLSearchParams('page=3&sort-key=upcomingValue');
    const updated = computeUpdatedParams(current, { category: 'DeFi' });

    expect(updated.get('category')).toBe('DeFi');
    expect(updated.get('page')).toBe('1');
    expect(updated.get('sort-key')).toBe('upcomingValue');
  });

  it('preserves existing page when only page or sort changes', () => {
    const current = new URLSearchParams('page=4&category=DeFi');
    const updated = computeUpdatedParams(current, { 'sort-key': 'price', 'sort-direction': 'asc' });

    expect(updated.get('page')).toBe('4');
    expect(updated.get('category')).toBe('DeFi');
    expect(updated.get('sort-key')).toBe('price');
  });
});

describe('omitDefaults', () => {
  it('turns values equal to their default into null so the param is dropped', () => {
    const defaults = { category: 'All', q: '', page: 1 };
    expect(omitDefaults({ category: 'All', q: 'eth', page: 1 }, defaults)).toEqual({
      category: null,
      q: 'eth',
      page: null,
    });
  });

  it('keeps values that differ from the default', () => {
    expect(omitDefaults({ category: 'DeFi' }, { category: 'All' })).toEqual({ category: 'DeFi' });
  });

  it('keeps the URL free of the All default after a chip click', () => {
    const current = new URLSearchParams('category=DeFi&page=2');
    const next = computeUpdatedParams(current, omitDefaults({ category: 'All' }, { category: 'All' }));
    expect(next.has('category')).toBe(false);
  });
});

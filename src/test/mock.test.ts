import { describe, it, expect } from 'vitest';
import { mockData, generateMockDataset } from '../data/mock';

describe('Mock Data Layer', () => {
  it('contains exactly 60 tokens', () => {
    expect(mockData.tokens).toHaveLength(60);
  });

  it('contains unique tickers for all 60 tokens', () => {
    const tickers = mockData.tokens.map((t) => t.ticker);
    const uniqueTickers = new Set(tickers);
    expect(uniqueTickers.size).toBe(60);
  });

  it('contains unique names and slugs for all 60 tokens', () => {
    const names = mockData.tokens.map((t) => t.name);
    const slugs = mockData.tokens.map((t) => t.slug);
    expect(new Set(names).size).toBe(60);
    expect(new Set(slugs).size).toBe(60);
  });

  it('is completely deterministic across two separate generations', () => {
    const run1 = generateMockDataset(133742);
    const run2 = generateMockDataset(133742);

    expect(run1.tokens).toEqual(run2.tokens);
    expect(run1.marketMakers).toEqual(run2.marketMakers);
    expect(run1.homeFaq).toEqual(run2.homeFaq);
  });

  it('contains 45 evaluated market makers', () => {
    expect(mockData.marketMakers).toHaveLength(45);
  });
});

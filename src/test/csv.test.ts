import { describe, it, expect } from 'vitest';
import { escapeCsvCell, generateCsv } from '../lib/csv';

describe('CSV serialization', () => {
  it('escapes cells containing double-quotes by doubling them and enclosing in quotes', () => {
    const input = 'Token "Alpha" Vesting';
    const escaped = escapeCsvCell(input);
    expect(escaped).toBe('"Token ""Alpha"" Vesting"');
  });

  it('encloses cells containing commas in double-quotes', () => {
    const input = 'Community, Ecosystem, and Reserve';
    const escaped = escapeCsvCell(input);
    expect(escaped).toBe('"Community, Ecosystem, and Reserve"');
  });

  it('encloses cells containing newlines in double-quotes', () => {
    const input = 'Tranche 1\nTranche 2';
    const escaped = escapeCsvCell(input);
    expect(escaped).toBe('"Tranche 1\nTranche 2"');
  });

  it('handles null, undefined, and plain numbers correctly', () => {
    expect(escapeCsvCell(null)).toBe('');
    expect(escapeCsvCell(undefined)).toBe('');
    expect(escapeCsvCell(42.5)).toBe('42.5');
    expect(escapeCsvCell('SimpleText')).toBe('SimpleText');
  });

  it('generates multi-row CSV compliant with quotes, commas, and newlines', () => {
    const headers = ['Project', 'Mechanism', 'Allocation'];
    const rows = [
      ['Aetheris', 'Cliff "12M", linear\ndaily', 40000000],
      ['Vortexia', 'Standard, quarterly', 25000000],
    ];

    const result = generateCsv(headers, rows);
    const expected =
      'Project,Mechanism,Allocation\r\n' +
      'Aetheris,"Cliff ""12M"", linear\ndaily",40000000\r\n' +
      'Vortexia,"Standard, quarterly",25000000';

    expect(result).toBe(expected);
  });
});

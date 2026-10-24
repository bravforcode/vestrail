import { toFiniteOrNull } from './marketData';

export const DL_ATTRIBUTION = 'Powered by DefiLlama';

export type EmissionRow = {
  slug: string | null;
  token: string;
  name: string;
  circulatingSupply: number | null;
  maxSupply: number | null;
  totalLocked: number | null;
  mcap: number | null;
  unlocksPerDay: number | null;
};

// Maps the documented fields of DefiLlama's GET /api/emissions (Pro API).
// Rows without a name are dropped. Non-numeric values become null.
export function normalizeEmissions(raw: unknown): EmissionRow[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const rows: EmissionRow[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') {
      continue;
    }

    const obj = item as Record<string, unknown>;
    if (typeof obj.name !== 'string' || obj.name === '') {
      continue;
    }

    rows.push({
      slug: typeof obj.gecko_id === 'string' && obj.gecko_id !== '' ? obj.gecko_id : null,
      token: typeof obj.token === 'string' ? obj.token : '',
      name: obj.name,
      circulatingSupply: toFiniteOrNull(obj.circSupply),
      maxSupply: toFiniteOrNull(obj.maxSupply),
      totalLocked: toFiniteOrNull(obj.totalLocked),
      mcap: toFiniteOrNull(obj.mcap),
      unlocksPerDay: toFiniteOrNull(obj.unlocksPerDay),
    });
  }

  return rows;
}

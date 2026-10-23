import { useSearchParams } from 'react-router-dom';
import { useCallback, useMemo } from 'react';

/**
 * Parses a parameter from URLSearchParams with validation.
 * If the value is missing or not in allowedValues, returns defaultValue.
 */
export function parseUrlParam<T extends string>(
  searchParams: URLSearchParams,
  key: string,
  allowedValues: readonly T[] | undefined,
  defaultValue: T
): T {
  const val = searchParams.get(key);
  if (!val) return defaultValue;
  if (allowedValues && !allowedValues.includes(val as T)) {
    return defaultValue;
  }
  return val as T;
}

/**
 * Parses a numeric parameter (e.g., page, page-size) with validation.
 */
export function parseNumericParam(
  searchParams: URLSearchParams,
  key: string,
  defaultValue: number,
  min = 1,
  max = Infinity
): number {
  const raw = searchParams.get(key);
  if (!raw) return defaultValue;
  const parsed = parseInt(raw, 10);
  if (isNaN(parsed) || parsed < min || parsed > max) {
    return defaultValue;
  }
  return parsed;
}

/**
 * Pure helper to compute new URLSearchParams with filter changes resetting page to 1.
 */
export function computeUpdatedParams(
  current: URLSearchParams,
  updates: Record<string, string | number | null | undefined>,
  resetPageOnFilterChange = true
): URLSearchParams {
  const next = new URLSearchParams(current);
  let isFilterChange = false;

  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === undefined || value === '') {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page' && key !== 'sort-key' && key !== 'sort-direction') {
      isFilterChange = true;
    }
  }

  if (resetPageOnFilterChange && isFilterChange && !('page' in updates)) {
    next.set('page', '1');
  }

  return next;
}

/**
 * Maps any update equal to its default to null, so the param is removed from the URL
 * instead of being written as e.g. category=All.
 */
export function omitDefaults(
  updates: Record<string, string | number | null | undefined>,
  defaults: Record<string, string | number>
): Record<string, string | number | null | undefined> {
  const result: Record<string, string | number | null | undefined> = {};
  for (const [key, value] of Object.entries(updates)) {
    result[key] = value === defaults[key] ? null : value;
  }
  return result;
}

export interface UrlStateConfig<T> {
  defaults: T;
  allowed?: Partial<Record<keyof T, readonly string[]>>;
  numericKeys?: (keyof T)[];
}

/**
 * Hook to synchronize component state with URL search parameters.
 */
export function useUrlState<T extends Record<string, string | number>>(
  config: UrlStateConfig<T>
): [T, (updates: Partial<Record<keyof T, string | number | null | undefined>>) => void] {
  const [searchParams, setSearchParams] = useSearchParams();

  const state = useMemo(() => {
    const result = { ...config.defaults };
    for (const key of Object.keys(config.defaults) as (keyof T)[]) {
      const paramName = String(key);
      const isNumeric = config.numericKeys?.includes(key);

      if (isNumeric) {
        (result[key] as number) = parseNumericParam(
          searchParams,
          paramName,
          config.defaults[key] as number
        );
      } else {
        const allowed = config.allowed?.[key];
        (result[key] as string) = parseUrlParam(
          searchParams,
          paramName,
          allowed as readonly string[] | undefined,
          config.defaults[key] as string
        );
      }
    }
    return result;
  }, [searchParams, config]);

  const setUrlState = useCallback(
    (updates: Partial<Record<keyof T, string | number | null | undefined>>) => {
      const stringifiedUpdates: Record<string, string | number | null | undefined> = {};
      for (const [k, v] of Object.entries(updates)) {
        stringifiedUpdates[k] = v;
      }
      const nextParams = computeUpdatedParams(
        searchParams,
        omitDefaults(stringifiedUpdates, config.defaults)
      );
      setSearchParams(nextParams, { replace: true });
    },
    [searchParams, setSearchParams, config.defaults]
  );

  return [state, setUrlState];
}

const DASH = "—";

function isNil(value: number | null | undefined): value is null | undefined {
  return value === null || value === undefined || Number.isNaN(value);
}

/** Full integer/decimal with locale grouping, e.g. 12,345. */
export function formatNumber(value: number | null | undefined, fallback = DASH): string {
  if (isNil(value)) return fallback;
  return value.toLocaleString();
}

/** Compact notation for large counts, e.g. 12.3K, 4.1M. */
export function formatCompact(value: number | null | undefined, fallback = DASH): string {
  if (isNil(value)) return fallback;
  return new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * Percentage from a 0..1 fraction, e.g. 0.234 → "23.4%".
 * Pass `alreadyPercent` when the backend already returns 0..100.
 */
export function formatPercent(
  value: number | null | undefined,
  { fractionDigits = 1, alreadyPercent = false, fallback = DASH }: {
    fractionDigits?: number;
    alreadyPercent?: boolean;
    fallback?: string;
  } = {}
): string {
  if (isNil(value)) return fallback;
  const pct = alreadyPercent ? value : value * 100;
  return `${pct.toFixed(fractionDigits)}%`;
}

/** Currency amount, defaults to USD. Used for the revenue proxy. */
export function formatCurrency(
  value: number | null | undefined,
  { currency = "USD", fallback = DASH }: { currency?: string; fallback?: string } = {}
): string {
  if (isNil(value)) return fallback;
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Signed percentage change of `current` vs `previous`, in percentage points
 * (e.g. 12.5 for +12.5%). Returns null when it cannot be computed.
 */
export function percentChange(
  current: number | null | undefined,
  previous: number | null | undefined
): number | null {
  if (isNil(current) || isNil(previous) || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

interface StatTileProps {
  label: string;
  /** Pre-formatted value (use utils/format/*). */
  value: string;
  /** Signed percentage change vs the previous period, in percentage points. */
  delta?: number | null;
  /** Caption under the delta, e.g. "vs previous 30d". */
  deltaLabel?: string;
  /** When up is bad (e.g. churn), flips the good/bad coloring. */
  invertDelta?: boolean;
  /** Small helper line under the value. */
  hint?: string;
  loading?: boolean;
  className?: string;
}

export default function StatTile({
  label,
  value,
  delta = null,
  deltaLabel,
  invertDelta = false,
  hint,
  loading = false,
  className = "",
}: StatTileProps) {
  const hasDelta = delta !== null && delta !== undefined && Number.isFinite(delta);
  const isUp = hasDelta && (delta as number) > 0;
  const isFlat = hasDelta && (delta as number) === 0;
  const good = invertDelta ? !isUp : isUp;
  const deltaColor = isFlat
    ? "text-muted-foreground"
    : good
      ? "text-success-foreground"
      : "text-error-foreground";

  return (
    <div className={`rounded-xl border border-border bg-surface p-5 ${className}`}>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>

      {loading ? (
        <div className="mt-3 h-8 w-24 rounded bg-surface-selected animate-pulse" />
      ) : (
        <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground tabular-nums">{value}</p>
      )}

      {!loading && hasDelta && (
        <p className={`mt-1.5 flex items-center gap-1 text-xs font-medium ${deltaColor}`}>
          <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
            {isFlat ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
            ) : isUp ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0l-6 6m6-6l6 6" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m0 0l6-6m-6 6l-6-6" />
            )}
          </svg>
          <span className="tabular-nums">
            {(delta as number) > 0 ? "+" : ""}
            {(delta as number).toFixed(1)}%
          </span>
          {deltaLabel && <span className="font-normal text-subtle-foreground">{deltaLabel}</span>}
        </p>
      )}

      {!loading && hint && !hasDelta && <p className="mt-1.5 text-xs text-subtle-foreground">{hint}</p>}
    </div>
  );
}

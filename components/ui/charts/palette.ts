/**
 * Categorical chart palette — references the `--chart-*` CSS variables defined in
 * `app/globals.css` so every series follows the app's light/dark theme tokens.
 * Hues are assigned in this fixed order and never cycled beyond eight (past that,
 * fold into "Other" or facet — see the `dataviz` skill).
 */
export const CHART_SERIES = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
  "var(--chart-8)",
] as const;

/** Color for a series/category at a given index (wraps after eight). */
export function seriesColor(index: number): string {
  return CHART_SERIES[index % CHART_SERIES.length];
}

/** Recessive chart chrome, theme-aware. */
export const CHART_GRID = "var(--chart-grid)";
export const CHART_AXIS = "var(--chart-axis)";

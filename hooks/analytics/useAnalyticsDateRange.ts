"use client";

import { useMemo, useState } from "react";
import { AnalyticsBucket } from "@/services/analytics/analytics.types";

export type DateRangePreset = "7d" | "30d" | "90d";

const PRESET_DAYS: Record<DateRangePreset, number> = { "7d": 7, "30d": 30, "90d": 90 };

export const DATE_RANGE_PRESETS: { label: string; value: DateRangePreset }[] = [
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 90 days", value: "90d" },
];

function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export interface AnalyticsDateRange {
  preset: DateRangePreset;
  setPreset: (preset: DateRangePreset) => void;
  start: string;
  end: string;
  bucket: AnalyticsBucket;
  days: number;
}

/**
 * Global date-range selector that drives every analytics section. Presets are
 * 7 / 30 / 90 days (default 30). Daily buckets for ≤ 30 days, weekly for 90.
 */
export function useAnalyticsDateRange(initial: DateRangePreset = "30d"): AnalyticsDateRange {
  const [preset, setPreset] = useState<DateRangePreset>(initial);

  const range = useMemo(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (PRESET_DAYS[preset] - 1));
    const bucket: AnalyticsBucket = preset === "90d" ? "week" : "day";
    return { start: toISODate(start), end: toISODate(end), bucket, days: PRESET_DAYS[preset] };
  }, [preset]);

  return { preset, setPreset, ...range };
}

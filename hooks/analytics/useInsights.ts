"use client";

import { AnalyticsService } from "@/services/analytics/analytics.service";
import { useAnalyticsResource } from "./useAnalyticsResource";

/**
 * No date range, unlike every other analytics hook: a streak is live state, not a
 * windowed count — "how many people have a run going" has no start date. The empty
 * dep array is deliberate, not an oversight.
 */
export function useInsights() {
  return useAnalyticsResource(() => AnalyticsService.getInsights(), []);
}

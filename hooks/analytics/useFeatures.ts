"use client";

import { AnalyticsService } from "@/services/analytics/analytics.service";
import { AnalyticsRangeParams } from "@/services/analytics/analytics.types";
import { useAnalyticsResource } from "./useAnalyticsResource";

export function useFeatures(params: AnalyticsRangeParams) {
  return useAnalyticsResource(() => AnalyticsService.getFeatures(params), [params.start, params.end]);
}

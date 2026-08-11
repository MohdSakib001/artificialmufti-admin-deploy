"use client";

import { AnalyticsService } from "@/services/analytics/analytics.service";
import { AnalyticsRangeParams } from "@/services/analytics/analytics.types";
import { useAnalyticsResource } from "./useAnalyticsResource";

export function useSegments(params: AnalyticsRangeParams) {
  return useAnalyticsResource(() => AnalyticsService.getSegments(params), [params.start, params.end]);
}

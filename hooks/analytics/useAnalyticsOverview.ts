"use client";

import { AnalyticsService } from "@/services/analytics/analytics.service";
import { AnalyticsRangeParams } from "@/services/analytics/analytics.types";
import { useAnalyticsResource } from "./useAnalyticsResource";

export function useAnalyticsOverview(params: AnalyticsRangeParams) {
  return useAnalyticsResource(() => AnalyticsService.getOverview(params), [params.start, params.end]);
}

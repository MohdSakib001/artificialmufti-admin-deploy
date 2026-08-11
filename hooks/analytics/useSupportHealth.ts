"use client";

import { AnalyticsService } from "@/services/analytics/analytics.service";
import { AnalyticsRangeParams } from "@/services/analytics/analytics.types";
import { useAnalyticsResource } from "./useAnalyticsResource";

export function useSupportHealth(params: AnalyticsRangeParams) {
  return useAnalyticsResource(() => AnalyticsService.getSupportHealth(params), [params.start, params.end]);
}

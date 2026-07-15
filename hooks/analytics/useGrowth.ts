"use client";

import { AnalyticsService } from "@/services/analytics/analytics.service";
import { AnalyticsSeriesParams } from "@/services/analytics/analytics.types";
import { useAnalyticsResource } from "./useAnalyticsResource";

export function useGrowth(params: AnalyticsSeriesParams) {
  return useAnalyticsResource(
    () => AnalyticsService.getGrowth(params),
    [params.start, params.end, params.bucket]
  );
}

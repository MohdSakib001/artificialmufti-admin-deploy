"use client";

import { AnalyticsService } from "@/services/analytics/analytics.service";
import { AnalyticsSeriesParams } from "@/services/analytics/analytics.types";
import { useAnalyticsResource } from "./useAnalyticsResource";

export function useEngagement(params: AnalyticsSeriesParams) {
  return useAnalyticsResource(
    () => AnalyticsService.getEngagement(params),
    [params.start, params.end, params.bucket]
  );
}

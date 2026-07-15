"use client";

import { AnalyticsService } from "@/services/analytics/analytics.service";
import { AnalyticsSeriesParams } from "@/services/analytics/analytics.types";
import { useAnalyticsResource } from "./useAnalyticsResource";

export function useMonetization(params: AnalyticsSeriesParams) {
  return useAnalyticsResource(
    () => AnalyticsService.getMonetization(params),
    [params.start, params.end, params.bucket]
  );
}

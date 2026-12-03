"use client";

import { AnalyticsService } from "@/services/analytics/analytics.service";
import { AnalyticsRangeParams } from "@/services/analytics/analytics.types";
import { useAnalyticsResource } from "./useAnalyticsResource";

export function usePaidUsers(params: AnalyticsRangeParams) {
  return useAnalyticsResource(() => AnalyticsService.getPaidUsers(params), [params.start, params.end]);
}

export function useFunnel(params: AnalyticsRangeParams) {
  return useAnalyticsResource(() => AnalyticsService.getFunnel(params), [params.start, params.end]);
}

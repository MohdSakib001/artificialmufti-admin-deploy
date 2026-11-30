"use client";

import { AnalyticsService } from "@/services/analytics/analytics.service";
import { useAnalyticsResource } from "./useAnalyticsResource";

export function useSupportHealth() {
  return useAnalyticsResource(() => AnalyticsService.getSupportHealth(), []);
}

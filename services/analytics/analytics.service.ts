import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  AnalyticsOverview,
  AnalyticsRangeParams,
  AnalyticsSeriesParams,
  GrowthAnalytics,
  MonetizationAnalytics,
  PaidUsersAnalytics,
  FunnelAnalytics,
  RawGrowth,
  RawMonetization,
  RawOverview,
  RawSupport,
  SupportHealthAnalytics,
} from "./analytics.types";

const ANALYTICS_BASE_URL = "/admin/analytics";

const SECONDS_PER_HOUR = 3600;

/**
 * Anti-corruption layer: the backend serves snake_case, nested, provisional
 * shapes (see Raw* types). Every method below maps a raw backend response into
 * the camelCase UI types the hooks/page/charts consume, so divergences never
 * leak past this file. Mappers are defensive — a missing field degrades to
 * empty/undefined rather than throwing, preserving the page's graceful states.
 */

/** Applies `map` to a successful response's data; passes failures through untouched. */
function mapResponse<R, T>(res: ApiResponse<R>, map: (raw: R) => T): ApiResponse<T> {
  if (res.success && res.data != null) {
    return { success: true, data: map(res.data), error: null };
  }
  return { success: res.success, data: null, error: res.error };
}

function mapOverview(raw: RawOverview): AnalyticsOverview {
  return {
    totalUsers: raw.totalUsers,
    newUsers: raw.newUsers,
    activeSubscriptions: raw.activeSubscriptions,
    conversionRate: raw.conversionRate, // 0..1
  };
}

function mapGrowth(raw: RawGrowth): GrowthAnalytics {
  return {
    signups: (raw.signups ?? []).map((p) => ({ bucket: p.bucket, count: p.signups })),
    activeUsers: (raw.activeUsers ?? []).map((p) => ({ bucket: p.bucket, count: p.active_users })),
    questions: (raw.questions ?? []).map((p) => ({ bucket: p.bucket, count: p.questions })),
  };
}

function mapMonetization(raw: RawMonetization): MonetizationAnalytics {
  return {
    planSplit: (raw.summary?.plans ?? []).map((p) => ({ plan: p.plan_id, count: p.active_count })),
    newSubs: (raw.series ?? []).map((p) => ({ bucket: p.bucket, count: p.new_subs })),
    churned: (raw.series ?? []).map((p) => ({ bucket: p.bucket, count: p.churned })),
    churn: raw.summary?.churn_count,
    revenueByPlan: (raw.revenue?.by_plan ?? []).map((r) => ({ plan: r.plan_id, revenue: r.amount })),
    conversion: raw.conversion
      ? {
          capHit: raw.conversion.cap_hit_count,
          paid: raw.conversion.paid_count,
          rate: raw.conversion.conversion_rate, // 0..1
        }
      : undefined,
  };
}

function mapSupport(raw: RawSupport): SupportHealthAnalytics {
  return {
    ticketsByStatus: raw.tickets_by_status ?? [],
    avgResolutionHours:
      raw.avg_resolution_seconds != null ? raw.avg_resolution_seconds / SECONDS_PER_HOUR : undefined,
    botResolved: raw.sessions?.bot_resolved,
    escalated: raw.sessions?.escalated,
  };
}

export class AnalyticsService {
  static async getOverview(params: AnalyticsRangeParams): Promise<ApiResponse<AnalyticsOverview>> {
    const res = await Http.get<RawOverview>(`${ANALYTICS_BASE_URL}/overview`, { params });
    return mapResponse(res, mapOverview);
  }

  static async getGrowth(params: AnalyticsSeriesParams): Promise<ApiResponse<GrowthAnalytics>> {
    const res = await Http.get<RawGrowth>(`${ANALYTICS_BASE_URL}/growth`, { params });
    return mapResponse(res, mapGrowth);
  }

  static async getMonetization(params: AnalyticsSeriesParams): Promise<ApiResponse<MonetizationAnalytics>> {
    const res = await Http.get<RawMonetization>(`${ANALYTICS_BASE_URL}/monetization`, { params });
    return mapResponse(res, mapMonetization);
  }

  static async getSupportHealth(): Promise<ApiResponse<SupportHealthAnalytics>> {
    const res = await Http.get<RawSupport>(`${ANALYTICS_BASE_URL}/support`);
    return mapResponse(res, mapSupport);
  }

  static getPaidUsers(params: AnalyticsRangeParams): Promise<ApiResponse<PaidUsersAnalytics>> {
    return Http.get<PaidUsersAnalytics>(`${ANALYTICS_BASE_URL}/paid-users`, { params });
  }

  static getFunnel(params: AnalyticsRangeParams): Promise<ApiResponse<FunnelAnalytics>> {
    return Http.get<FunnelAnalytics>(`${ANALYTICS_BASE_URL}/funnel`, { params });
  }
}

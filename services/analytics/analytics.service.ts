import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  AnalyticsOverview,
  AnalyticsRangeParams,
  AnalyticsSeriesParams,
  EngagementAnalytics,
  FeatureAnalytics,
  GrowthAnalytics,
  InsightsAnalytics,
  MonetizationAnalytics,
  RawEngagement,
  RawFeatures,
  RawGrowth,
  RawInsights,
  RawMonetization,
  RawOverview,
  RawSegments,
  RawSupport,
  SegmentsAnalytics,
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
  // Backend provides no `previous` block, so period-over-period deltas won't
  // show. newUsers/questions are in-range totals from the backend.
  return {
    totalUsers: raw.totalUsers,
    newUsers: raw.newUsers,
    questions: raw.questions,
    activeSubscriptions: raw.activeSubscriptions,
    totalConversations: raw.totalConversations,
    totalMessages: raw.totalMessages,
    conversionRate: raw.conversionRate, // 0..1
  };
}

function mapGrowth(raw: RawGrowth): GrowthAnalytics {
  return {
    signups: (raw.signups ?? []).map((p) => ({ bucket: p.bucket, count: p.signups })),
    activeUsers: (raw.activeUsers ?? []).map((p) => ({ bucket: p.bucket, count: p.active_users })),
  };
}

function mapEngagement(raw: RawEngagement): EngagementAnalytics {
  const series = raw.series ?? [];
  return {
    questions: series.map((p) => ({ bucket: p.bucket, count: p.questions })),
    conversations: series.map((p) => ({ bucket: p.bucket, count: p.conversations })),
  };
}

function mapMonetization(raw: RawMonetization): MonetizationAnalytics {
  return {
    planSplit: (raw.summary?.plans ?? []).map((p) => ({ plan: p.plan_id, count: p.active_count })),
    newSubs: (raw.series ?? []).map((p) => ({ bucket: p.bucket, count: p.new_subs })),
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

function mapFeatures(raw: RawFeatures): FeatureAnalytics {
  return {
    prayerSettingsConfiguredPct: raw.prayer?.configured_pct, // 0..1
    calcMethodDistribution: raw.prayer?.calc_method ?? [],
    tasbeehTotalTaps: raw.tasbeeh?.total_taps,
    notificationReadRate: raw.notifications?.read_rate, // 0..1
  };
}

function mapInsights(raw: RawInsights): InsightsAnalytics {
  return {
    totalUsers: raw.total_users,
    features: (raw.features ?? []).map((f) => ({
      feature: f.feature,
      adopters: f.adopters ?? 0,
      adoptionPct: f.adoption_pct ?? 0,
      activeToday: f.active_today ?? 0,
      active7d: f.active_7d ?? 0,
      avgCurrentStreak: f.avg_current_streak ?? 0,
      bestStreak: f.best_streak ?? 0,
      stillActivePct: f.still_active_pct ?? 0,
    })),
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

function mapSegments(raw: RawSegments): SegmentsAnalytics {
  return {
    bySect: raw.by_sect ?? [],
    byMadhhab: raw.by_madhhab ?? [],
    byExperience: raw.by_experience_level ?? [],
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

  static async getEngagement(params: AnalyticsSeriesParams): Promise<ApiResponse<EngagementAnalytics>> {
    const res = await Http.get<RawEngagement>(`${ANALYTICS_BASE_URL}/engagement`, { params });
    return mapResponse(res, mapEngagement);
  }

  static async getMonetization(params: AnalyticsSeriesParams): Promise<ApiResponse<MonetizationAnalytics>> {
    const res = await Http.get<RawMonetization>(`${ANALYTICS_BASE_URL}/monetization`, { params });
    return mapResponse(res, mapMonetization);
  }

  static async getFeatures(params: AnalyticsRangeParams): Promise<ApiResponse<FeatureAnalytics>> {
    const res = await Http.get<RawFeatures>(`${ANALYTICS_BASE_URL}/features`, { params });
    return mapResponse(res, mapFeatures);
  }

  static async getInsights(): Promise<ApiResponse<InsightsAnalytics>> {
    // No range params: streaks are a live state, not a windowed count — "how many
    // people have a run going right now" has no start date.
    const res = await Http.get<RawInsights>(`${ANALYTICS_BASE_URL}/insights`);
    return mapResponse(res, mapInsights);
  }

  static async getSupportHealth(params: AnalyticsRangeParams): Promise<ApiResponse<SupportHealthAnalytics>> {
    const res = await Http.get<RawSupport>(`${ANALYTICS_BASE_URL}/support`, { params });
    return mapResponse(res, mapSupport);
  }

  static async getSegments(params: AnalyticsRangeParams): Promise<ApiResponse<SegmentsAnalytics>> {
    const res = await Http.get<RawSegments>(`${ANALYTICS_BASE_URL}/segments`, { params });
    return mapResponse(res, mapSegments);
  }
}

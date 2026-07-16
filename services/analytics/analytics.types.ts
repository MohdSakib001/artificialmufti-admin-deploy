/**
 * Types for the admin analytics dashboard (GET /admin/analytics/*).
 *
 * Field names follow the backend contract but are treated as provisional — every
 * section-level field is optional so a missing value degrades to a dash/empty
 * state rather than crashing the page.
 */

export type AnalyticsBucket = "day" | "week";

export interface AnalyticsRangeParams {
  start: string; // ISO date (YYYY-MM-DD)
  end: string; // ISO date (YYYY-MM-DD)
}

export interface AnalyticsSeriesParams extends AnalyticsRangeParams {
  bucket?: AnalyticsBucket;
}

/** A point in a bucketed time series. */
export interface TimeBucketPoint {
  bucket: string; // ISO timestamp
  count: number;
}

/**
 * Loose categorical datum — the backend labels categories with different keys
 * depending on the dimension (plan, method, sect, madhhab, status, …). The UI
 * resolves a display label via the first present key (see `categoryLabel`).
 */
export type CategoryDatum = {
  count: number;
} & Partial<
  Record<
    "label" | "name" | "value" | "method" | "plan" | "sect" | "madhhab" | "experience" | "status",
    string
  >
>;

/* ------------------------------------------------------------------ overview */

export interface OverviewMetrics {
  totalUsers?: number;
  newUsers?: number;
  activeSubscriptions?: number;
  totalConversations?: number;
  totalMessages?: number;
  questions?: number; // questions asked in range
  conversionRate?: number; // 0..1 fraction
}

export interface AnalyticsOverview extends OverviewMetrics {
  /** Same metrics for the preceding period of equal length, for deltas. */
  previous?: OverviewMetrics;
}

/* -------------------------------------------------------------------- growth */

export interface GrowthAnalytics {
  signups?: TimeBucketPoint[];
  activeUsers?: TimeBucketPoint[];
}

/* ---------------------------------------------------------------- engagement */

export interface EngagementAnalytics {
  questions?: TimeBucketPoint[];
  conversations?: TimeBucketPoint[];
}

/* -------------------------------------------------------------- monetization */

export interface PlanSplitDatum {
  plan: string;
  count: number;
}

export interface RevenueDatum {
  plan: string;
  revenue: number;
}

export interface ConversionMetrics {
  capHit?: number; // users who hit the free question cap
  paid?: number; // of those, how many converted to paid
  rate?: number; // 0..1 fraction
}

export interface MonetizationAnalytics {
  planSplit?: PlanSplitDatum[];
  newSubs?: TimeBucketPoint[];
  churn?: number;
  revenueByPlan?: RevenueDatum[];
  conversion?: ConversionMetrics;
}

/* ----------------------------------------------------------------- features */

export interface FeatureAnalytics {
  prayerSettingsConfiguredPct?: number; // 0..1 fraction
  calcMethodDistribution?: CategoryDatum[];
  tasbeehTotalTaps?: number;
  notificationReadRate?: number; // 0..1 fraction
}

/* ----------------------------------------------------------------- insights */

/**
 * Per-feature engagement from the global `user_insights` table.
 *
 * A list, not named fields: that table's design is that new features add rows, so
 * anything here that named daily_verse/sadaqah/app_open would need editing every
 * time one is added.
 */
export interface InsightFeature {
  feature: string;
  adopters: number;
  adoptionPct: number; // 0..1 fraction
  activeToday: number;
  active7d: number;
  avgCurrentStreak: number;
  bestStreak: number;
  stillActivePct: number; // 0..1 fraction
}

export interface InsightsAnalytics {
  totalUsers?: number;
  features: InsightFeature[];
}

/* ------------------------------------------------------------------ support */

export interface SupportHealthAnalytics {
  ticketsByStatus?: CategoryDatum[];
  avgResolutionHours?: number;
  botResolved?: number;
  escalated?: number;
}

/* ----------------------------------------------------------------- segments */

export interface SegmentsAnalytics {
  bySect?: CategoryDatum[];
  byMadhhab?: CategoryDatum[];
  byExperience?: CategoryDatum[];
}

/* ============================================================================
 * Raw backend response shapes (source of truth: artificial-mufti-backend
 * src/admin/analytics/* + supabase/migrations/20260715_analytics_functions.sql).
 *
 * These describe the snake_case JSON inside the `{ success, data, error }`
 * envelope's `data` field, exactly as the Nest service returns it. The admin
 * `AnalyticsService` maps each of these into the camelCase UI types above
 * (anti-corruption layer) so the hooks/page/charts never see backend naming.
 *
 * Percentage fields (conversion_rate, configured_pct, read_rate) are 0..1
 * fractions (SQL `round(ratio, 4)`); resolution time is in SECONDS.
 * ========================================================================== */

export interface RawTimePoint {
  bucket: string;
  [metric: string]: string | number;
}

export interface RawOverview {
  totalUsers?: number;
  newUsers?: number; // signups in range
  questions?: number; // questions asked in range
  totalBlogs?: number;
  publishedBlogs?: number;
  activeSubscriptions?: number;
  totalConversations?: number;
  totalMessages?: number;
  capHitUsers?: number;
  paidUsers?: number;
  conversionRate?: number; // 0..1
}

export interface RawGrowth {
  bucket?: AnalyticsBucket;
  signups?: Array<{ bucket: string; signups: number }>;
  activeUsers?: Array<{ bucket: string; active_users: number }>;
}

export interface RawEngagement {
  bucket?: AnalyticsBucket;
  series?: Array<{ bucket: string; questions: number; conversations: number }>;
}

export interface RawMonetization {
  bucket?: AnalyticsBucket;
  summary?: {
    plans?: Array<{ plan_id: string; active_count: number }>;
    active_total?: number;
    churn_count?: number;
  };
  series?: Array<{ bucket: string; new_subs: number; churned: number }>;
  revenue?: {
    by_plan?: Array<{ plan_id: string; amount: number; count: number }>;
    by_country?: Array<{ country_code: string; amount: number; count: number }>;
    by_currency?: Array<{ currency_code: string; amount: number; count: number }>;
  };
  conversion?: {
    cap_hit_count?: number;
    paid_count?: number;
    conversion_rate?: number; // 0..1
  };
}

export interface RawFeatures {
  prayer?: {
    total_users?: number;
    configured_count?: number;
    configured_pct?: number; // 0..1
    calc_method?: CategoryDatum[];
    madhab?: CategoryDatum[];
  };
  tasbeeh?: { total_taps?: number; session_count?: number; user_count?: number };
  notifications?: { total?: number; read?: number; read_rate?: number }; // read_rate 0..1
}

export interface RawInsights {
  total_users?: number;
  features?: {
    feature: string;
    adopters?: number;
    adoption_pct?: number;
    active_today?: number;
    active_7d?: number;
    avg_current_streak?: number;
    best_streak?: number;
    still_active_pct?: number;
  }[];
}

export interface RawSupport {
  tickets_by_status?: CategoryDatum[];
  avg_resolution_seconds?: number;
  resolved_count?: number;
  sessions?: { bot_resolved?: number; escalated?: number; active?: number };
}

export interface RawSegments {
  by_sect?: CategoryDatum[];
  by_madhhab?: CategoryDatum[];
  by_experience_level?: CategoryDatum[];
}

/** Resolves a human label from a loosely-keyed categorical datum. */
export function categoryLabel(datum: CategoryDatum): string {
  return (
    datum.label ??
    datum.name ??
    datum.value ??
    datum.method ??
    datum.plan ??
    datum.sect ??
    datum.madhhab ??
    datum.experience ??
    datum.status ??
    "—"
  );
}

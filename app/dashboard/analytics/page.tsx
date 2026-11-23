"use client";

import { ReactNode } from "react";
import Card from "@/components/ui/Card";
import Tabs from "@/components/ui/Tabs";
import Spinner from "@/components/ui/Spinner";
import Alert from "@/components/ui/Alert";
import StatTile from "@/components/ui/charts/StatTile";
import LineChart from "@/components/ui/charts/LineChart";
import AreaChart from "@/components/ui/charts/AreaChart";
import BarChart, { type BarDatum } from "@/components/ui/charts/BarChart";
import { seriesColor } from "@/components/ui/charts/palette";
import { useAnalyticsDateRange, DATE_RANGE_PRESETS, type DateRangePreset } from "@/hooks/analytics/useAnalyticsDateRange";
import { useAnalyticsOverview } from "@/hooks/analytics/useAnalyticsOverview";
import { useGrowth } from "@/hooks/analytics/useGrowth";
import { useMonetization } from "@/hooks/analytics/useMonetization";
import {
  AnalyticsBucket,
  TimeBucketPoint,
} from "@/services/analytics/analytics.types";
import { formatCompact, formatCurrency, formatNumber, formatPercent } from "@/utils/format/number";

/* --------------------------------------------------------------- helpers */

function formatBucketLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

interface MergeInput {
  name: string;
  color: string;
  points?: TimeBucketPoint[];
}

function mergeTimeSeries(inputs: MergeInput[]) {
  const keys = Array.from(new Set(inputs.flatMap((i) => (i.points ?? []).map((p) => p.bucket)))).sort();
  const labels = keys.map(formatBucketLabel);
  const series = inputs.map((i) => {
    const byBucket = new Map((i.points ?? []).map((p) => [p.bucket, p.count]));
    return {
      name: i.name,
      color: i.color,
      values: keys.map((k) => (byBucket.has(k) ? (byBucket.get(k) as number) : null)),
    };
  });
  return { labels, series, isEmpty: keys.length === 0 };
}

/* --------------------------------------------------------------- Section */

interface SectionProps {
  title: string;
  description?: string;
  isLoading: boolean;
  error: string | null;
  isEmpty: boolean;
  footnote?: string;
  action?: ReactNode;
  children: ReactNode;
}

function Section({ title, description, isLoading, error, isEmpty, footnote, action, children }: SectionProps) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>

      <div className="mt-5">
        {error ? (
          <Alert variant="error" message={error} onDismiss={() => {}} />
        ) : isLoading ? (
          <div className="flex min-h-[220px] items-center justify-center">
            <Spinner label={`Loading ${title.toLowerCase()}`} />
          </div>
        ) : isEmpty ? (
          <div className="flex min-h-[160px] items-center justify-center text-sm text-subtle-foreground">
            No data for this range.
          </div>
        ) : (
          children
        )}
      </div>

      {footnote && !error && <p className="mt-4 text-xs text-subtle-foreground">{footnote}</p>}
    </Card>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-subtle-foreground">{children}</h3>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

/* ------------------------------------------------------------------ page */

export default function AnalyticsPage() {
  const range = useAnalyticsDateRange();
  const params = { start: range.start, end: range.end };
  const seriesParams = { start: range.start, end: range.end, bucket: range.bucket as AnalyticsBucket };

  const overview = useAnalyticsOverview(params);
  const growth = useGrowth(seriesParams);
  const monetization = useMonetization(seriesParams);

  const o = overview.data;

  const growthCharts = [
    { title: "Signups", points: growth.data?.signups },
    { title: "Active users", points: growth.data?.activeUsers },
    { title: "Questions asked", points: growth.data?.questions },
  ].map((c) => ({ title: c.title, ...mergeTimeSeries([{ name: c.title, color: seriesColor(0), points: c.points }]) }));
  const growthEmpty = growthCharts.every((c) => c.isEmpty);

  const movementSeries = mergeTimeSeries([
    { name: "New", color: seriesColor(0), points: monetization.data?.newSubs },
    { name: "Churned", color: seriesColor(1), points: monetization.data?.churned },
  ]);

  const planBars: BarDatum[] = (monetization.data?.planSplit ?? [])
    .map((p) => ({ label: p.plan, value: p.count }))
    .sort((a, b) => b.value - a.value);
  const revenueBars: BarDatum[] = (monetization.data?.revenueByPlan ?? [])
    .map((r) => ({ label: r.plan, value: r.revenue }))
    .sort((a, b) => b.value - a.value);
  const conversion = monetization.data?.conversion;

  const monetizationEmpty =
    !monetization.data ||
    (planBars.length === 0 &&
      movementSeries.isEmpty &&
      revenueBars.length === 0 &&
      monetization.data.churn == null &&
      !conversion);

  return (
    <div className="space-y-8">
      {/* Header + global date range */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Analytics</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {range.start} – {range.end}
          </p>
        </div>
        <Tabs<DateRangePreset> items={DATE_RANGE_PRESETS} value={range.preset} onChange={range.setPreset} />
      </div>

      {/* Overview KPI row */}
      <section className="space-y-4">
        <SectionLabel>Overview</SectionLabel>
        {overview.error ? (
          <Alert variant="error" message={overview.error} onDismiss={() => {}} />
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatTile label="Total users" value={formatNumber(o?.totalUsers)} loading={overview.isLoading} />
            <StatTile label="New users" value={formatNumber(o?.newUsers)} hint="In selected range" loading={overview.isLoading} />
            <StatTile label="Active subscriptions" value={formatNumber(o?.activeSubscriptions)} loading={overview.isLoading} />
            <StatTile label="Free cap → paid" value={formatPercent(o?.conversionRate)} hint="All time" loading={overview.isLoading} />
          </div>
        )}
      </section>

      {/* Growth */}
      <Section
        title="Growth"
        description="Signups, active users and questions asked over time."
        footnote="Questions exclude incognito chats."
        isLoading={growth.isLoading}
        error={growth.error}
        isEmpty={growthEmpty}
      >
        <div className="grid gap-8 lg:grid-cols-3">
          {growthCharts.map((c) => (
            <div key={c.title}>
              <p className="mb-3 text-sm font-medium text-foreground">{c.title}</p>
              <div className="overflow-x-auto">
                <AreaChart labels={c.labels} series={c.series} height={180} valueFormat={formatCompact} />
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Monetization */}
      <Section
        title="Monetization"
        description="Free-cap conversion, subscription movement and plan mix."
        isLoading={monetization.isLoading}
        error={monetization.error}
        isEmpty={monetizationEmpty}
      >
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <StatTile label="Hit free cap" value={formatNumber(conversion?.capHit)} hint="All time" />
            <StatTile label="Converted to paid" value={formatNumber(conversion?.paid)} hint="All time" />
            <StatTile label="Churned" value={formatNumber(monetization.data?.churn)} hint="All time" />
          </div>

          {!movementSeries.isEmpty && (
            <div>
              <p className="mb-3 text-sm font-medium text-foreground">New vs churned subscriptions</p>
              <div className="overflow-x-auto">
                <LineChart labels={movementSeries.labels} series={movementSeries.series} height={220} valueFormat={formatCompact} />
              </div>
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-medium text-foreground">Active subscribers by plan</p>
              {planBars.length > 0 ? (
                <BarChart data={planBars} valueFormat={formatNumber} />
              ) : (
                <p className="text-sm text-subtle-foreground">No plan data.</p>
              )}
            </div>
            {revenueBars.length > 0 && (
              <div>
                <p className="mb-3 text-sm font-medium text-foreground">Revenue by plan (proxy)</p>
                <BarChart data={revenueBars} valueFormat={(n) => formatCurrency(n)} />
              </div>
            )}
          </div>
        </div>
      </Section>
    </div>
  );
}

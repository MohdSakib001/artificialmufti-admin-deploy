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
import DonutChart, { type DonutDatum } from "@/components/ui/charts/DonutChart";
import { seriesColor } from "@/components/ui/charts/palette";
import { useAnalyticsDateRange, DATE_RANGE_PRESETS, type DateRangePreset } from "@/hooks/analytics/useAnalyticsDateRange";
import { useAnalyticsOverview } from "@/hooks/analytics/useAnalyticsOverview";
import { useGrowth } from "@/hooks/analytics/useGrowth";
import { useEngagement } from "@/hooks/analytics/useEngagement";
import { useMonetization } from "@/hooks/analytics/useMonetization";
import { useFeatures } from "@/hooks/analytics/useFeatures";
import { useInsights } from "@/hooks/analytics/useInsights";
import { useSupportHealth } from "@/hooks/analytics/useSupportHealth";
import { useSegments } from "@/hooks/analytics/useSegments";
import {
  AnalyticsBucket,
  CategoryDatum,
  TimeBucketPoint,
  categoryLabel,
} from "@/services/analytics/analytics.types";
import { formatCompact, formatCurrency, formatNumber, formatPercent, percentChange } from "@/utils/format/number";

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

function toBars(data: CategoryDatum[] | undefined): BarDatum[] {
  return (data ?? []).map((d) => ({ label: categoryLabel(d), value: d.count }));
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
  const engagement = useEngagement(seriesParams);
  const monetization = useMonetization(seriesParams);
  const insights = useInsights();
  const features = useFeatures(params);
  const support = useSupportHealth(params);
  const segments = useSegments(params);

  const prevLabel = `vs prev ${range.days}d`;
  const o = overview.data;
  const prev = o?.previous;

  const growthSeries = mergeTimeSeries([
    { name: "Signups", color: seriesColor(0), points: growth.data?.signups },
    { name: "Active users", color: seriesColor(1), points: growth.data?.activeUsers },
  ]);
  const engagementSeries = mergeTimeSeries([
    { name: "Questions", color: seriesColor(0), points: engagement.data?.questions },
    { name: "Conversations", color: seriesColor(4), points: engagement.data?.conversations },
  ]);
  const newSubsSeries = mergeTimeSeries([
    { name: "New subscriptions", color: seriesColor(1), points: monetization.data?.newSubs },
  ]);

  const planSplit: DonutDatum[] = (monetization.data?.planSplit ?? []).map((p, i) => ({
    label: p.plan,
    value: p.count,
    color: seriesColor(i),
  }));
  const revenueBars: BarDatum[] = (monetization.data?.revenueByPlan ?? []).map((r) => ({
    label: r.plan,
    value: r.revenue,
  }));
  const conversion = monetization.data?.conversion;

  const monetizationEmpty =
    !monetization.data ||
    (planSplit.length === 0 &&
      newSubsSeries.isEmpty &&
      revenueBars.length === 0 &&
      monetization.data.churn == null &&
      !conversion);

  const calcMethodBars = toBars(features.data?.calcMethodDistribution);
  const featuresEmpty =
    !features.data ||
    (calcMethodBars.length === 0 &&
      features.data.prayerSettingsConfiguredPct == null &&
      features.data.tasbeehTotalTaps == null &&
      features.data.notificationReadRate == null);

  const ticketBars = toBars(support.data?.ticketsByStatus);
  const supportEmpty =
    !support.data ||
    (ticketBars.length === 0 &&
      support.data.avgResolutionHours == null &&
      support.data.botResolved == null &&
      support.data.escalated == null);

  const sectBars = toBars(segments.data?.bySect);
  const madhhabBars = toBars(segments.data?.byMadhhab);
  const experienceBars = toBars(segments.data?.byExperience);
  const segmentsEmpty = !segments.data || (sectBars.length === 0 && madhhabBars.length === 0 && experienceBars.length === 0);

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
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            <StatTile label="Total users" value={formatNumber(o?.totalUsers)} delta={percentChange(o?.totalUsers, prev?.totalUsers)} deltaLabel={prevLabel} loading={overview.isLoading} />
            <StatTile label="New users" value={formatNumber(o?.newUsers)} delta={percentChange(o?.newUsers, prev?.newUsers)} deltaLabel={prevLabel} loading={overview.isLoading} />
            <StatTile label="Active subscriptions" value={formatNumber(o?.activeSubscriptions)} delta={percentChange(o?.activeSubscriptions, prev?.activeSubscriptions)} deltaLabel={prevLabel} loading={overview.isLoading} />
            <StatTile label="Conversion rate" value={formatPercent(o?.conversionRate)} delta={percentChange(o?.conversionRate, prev?.conversionRate)} deltaLabel={prevLabel} loading={overview.isLoading} />
            <StatTile label="Conversations" value={formatNumber(o?.totalConversations)} delta={percentChange(o?.totalConversations, prev?.totalConversations)} deltaLabel={prevLabel} loading={overview.isLoading} />
            <StatTile label="Messages" value={formatNumber(o?.totalMessages)} delta={percentChange(o?.totalMessages, prev?.totalMessages)} deltaLabel={prevLabel} loading={overview.isLoading} />
            <StatTile label="Questions" value={formatNumber(o?.questions)} delta={percentChange(o?.questions, prev?.questions)} deltaLabel={prevLabel} loading={overview.isLoading} />
          </div>
        )}
      </section>

      {/* Growth */}
      <Section
        title="Growth"
        description="New signups and active users over time."
        isLoading={growth.isLoading}
        error={growth.error}
        isEmpty={growthSeries.isEmpty}
      >
        <div className="overflow-x-auto">
          <LineChart labels={growthSeries.labels} series={growthSeries.series} valueFormat={formatCompact} />
        </div>
      </Section>

      {/* Engagement */}
      <Section
        title="Engagement"
        description="Questions asked and conversations started over time."
        isLoading={engagement.isLoading}
        error={engagement.error}
        isEmpty={engagementSeries.isEmpty}
        footnote="Engagement excludes incognito chats."
      >
        <div className="overflow-x-auto">
          <LineChart labels={engagementSeries.labels} series={engagementSeries.series} valueFormat={formatCompact} />
        </div>
      </Section>

      {/* Monetization */}
      <Section
        title="Monetization"
        description="Plan mix, subscription movement, and free-cap conversion."
        isLoading={monetization.isLoading}
        error={monetization.error}
        isEmpty={monetizationEmpty}
      >
        <div className="space-y-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-medium text-foreground">Plan split</p>
              {planSplit.length > 0 ? (
                <DonutChart data={planSplit} centerLabel="Subscribers" />
              ) : (
                <p className="text-sm text-subtle-foreground">No plan data.</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4 self-start">
              <StatTile label="Churn" value={formatNumber(monetization.data?.churn)} invertDelta />
              <StatTile label="Cap → paid rate" value={formatPercent(conversion?.rate)} />
              <StatTile label="Hit free cap" value={formatNumber(conversion?.capHit)} />
              <StatTile label="Converted to paid" value={formatNumber(conversion?.paid)} />
            </div>
          </div>

          {!newSubsSeries.isEmpty && (
            <div>
              <p className="mb-3 text-sm font-medium text-foreground">New subscriptions</p>
              <div className="overflow-x-auto">
                <AreaChart labels={newSubsSeries.labels} series={newSubsSeries.series} height={200} valueFormat={formatCompact} />
              </div>
            </div>
          )}

          {revenueBars.length > 0 && (
            <div>
              <p className="mb-3 text-sm font-medium text-foreground">Revenue by plan (proxy)</p>
              <div className="overflow-x-auto">
                <BarChart data={revenueBars} valueFormat={(n) => formatCurrency(n)} />
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* Streaks & retention, off the global user_insights table. */}
      <Section
        title="Streaks & retention"
        description="Every feature that records a streak, from the one insights table they share."
        isLoading={insights.isLoading}
        error={insights.error}
        isEmpty={!insights.data || insights.data.features.length === 0}
        footnote="A streak is live state, so these ignore the date range above. Days roll over at UTC midnight."
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="pb-2 font-medium text-subtle-foreground">Feature</th>
                <th className="pb-2 font-medium text-subtle-foreground">Adopters</th>
                <th className="pb-2 font-medium text-subtle-foreground">Adoption</th>
                <th className="pb-2 font-medium text-subtle-foreground">Active today</th>
                <th className="pb-2 font-medium text-subtle-foreground">Active 7d</th>
                <th className="pb-2 font-medium text-subtle-foreground">Still active</th>
                <th className="pb-2 font-medium text-subtle-foreground">Avg streak</th>
                <th className="pb-2 font-medium text-subtle-foreground">Best</th>
              </tr>
            </thead>
            <tbody>
              {insights.data?.features.map((f) => (
                <tr key={f.feature} className="border-b border-border/50 last:border-0">
                  <td className="py-2.5 font-medium text-foreground">{f.feature}</td>
                  <td className="py-2.5 font-mono">{formatCompact(f.adopters)}</td>
                  <td className="py-2.5">{formatPercent(f.adoptionPct)}</td>
                  <td className="py-2.5 font-mono">{formatCompact(f.activeToday)}</td>
                  <td className="py-2.5 font-mono">{formatCompact(f.active7d)}</td>
                  {/* The question this table exists for: of everyone who ever
                      started, how many are still going this week? */}
                  <td className="py-2.5">{formatPercent(f.stillActivePct)}</td>
                  {/* Averaged over live streaks only — including the long-lapsed
                      would report ~0 forever and say nothing about whether the
                      habit sticks for anyone. */}
                  <td className="py-2.5 font-mono">{formatNumber(f.avgCurrentStreak)}</td>
                  <td className="py-2.5 font-mono">{formatCompact(f.bestStreak)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Feature adoption */}
      <Section
        title="Feature adoption"
        description="How the wider app surface is being used."
        isLoading={features.isLoading}
        error={features.error}
        isEmpty={featuresEmpty}
      >
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <StatTile label="Prayer settings configured" value={formatPercent(features.data?.prayerSettingsConfiguredPct)} />
            <StatTile label="Notification read rate" value={formatPercent(features.data?.notificationReadRate)} />
            <StatTile label="Tasbeeh taps" value={formatCompact(features.data?.tasbeehTotalTaps)} />
          </div>
          {calcMethodBars.length > 0 && (
            <div>
              <p className="mb-3 text-sm font-medium text-foreground">Calculation method distribution</p>
              <div className="overflow-x-auto">
                <BarChart data={calcMethodBars} valueFormat={formatCompact} />
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* Support health */}
      <Section
        title="Support health"
        description="Ticket volume, resolution, and bot deflection."
        isLoading={support.isLoading}
        error={support.error}
        isEmpty={supportEmpty}
      >
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <StatTile label="Avg resolution" value={support.data?.avgResolutionHours != null ? `${support.data.avgResolutionHours.toFixed(1)}h` : "—"} />
            <StatTile label="Bot resolved" value={formatNumber(support.data?.botResolved)} />
            <StatTile label="Escalated" value={formatNumber(support.data?.escalated)} />
          </div>
          {ticketBars.length > 0 && (
            <div>
              <p className="mb-3 text-sm font-medium text-foreground">Tickets by status</p>
              <div className="overflow-x-auto">
                <BarChart data={ticketBars} valueFormat={formatNumber} />
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* Audience segments */}
      <Section
        title="Audience segments"
        description="User distribution by sect, madhhab, and experience level."
        isLoading={segments.isLoading}
        error={segments.error}
        isEmpty={segmentsEmpty}
      >
        <div className="grid gap-8 lg:grid-cols-3">
          {[
            { title: "By sect", bars: sectBars },
            { title: "By madhhab", bars: madhhabBars },
            { title: "By experience", bars: experienceBars },
          ].map((group) => (
            <div key={group.title}>
              <p className="mb-3 text-sm font-medium text-foreground">{group.title}</p>
              {group.bars.length > 0 ? (
                <div className="overflow-x-auto">
                  <BarChart data={group.bars} rowHeight={30} valueFormat={formatCompact} />
                </div>
              ) : (
                <p className="text-sm text-subtle-foreground">No data.</p>
              )}
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

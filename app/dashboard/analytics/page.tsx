"use client";

import { ReactNode, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Card from "@/components/ui/Card";
import Tabs from "@/components/ui/Tabs";
import Spinner from "@/components/ui/Spinner";
import Alert from "@/components/ui/Alert";
import StatTile from "@/components/ui/charts/StatTile";
import LineChart from "@/components/ui/charts/LineChart";
import AreaChart from "@/components/ui/charts/AreaChart";
import { seriesColor } from "@/components/ui/charts/palette";
import { useAnalyticsDateRange, DATE_RANGE_PRESETS, type DateRangePreset } from "@/hooks/analytics/useAnalyticsDateRange";
import { useAnalyticsOverview } from "@/hooks/analytics/useAnalyticsOverview";
import { useGrowth } from "@/hooks/analytics/useGrowth";
import { useFunnel } from "@/hooks/analytics/usePaidUsers";
import {
  AnalyticsBucket,
  TimeBucketPoint,
} from "@/services/analytics/analytics.types";
import { formatCompact, formatNumber } from "@/utils/format/number";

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

function Panel({ isLoading, error, isEmpty, children }: { isLoading: boolean; error: string | null; isEmpty: boolean; children: ReactNode }) {
  return (
    <Card>
      {error ? (
        <Alert variant="error" message={error} onDismiss={() => {}} />
      ) : isLoading ? (
        <div className="flex min-h-[220px] items-center justify-center">
          <Spinner />
        </div>
      ) : isEmpty ? (
        <div className="flex min-h-[160px] items-center justify-center text-sm text-subtle-foreground">No data for this range.</div>
      ) : (
        children
      )}
    </Card>
  );
}

function Chart({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-sm font-medium text-foreground">{title}</p>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ page */

const VIEWS = [
  { value: "overview", label: "Overview" },
  { value: "funnel", label: "Funnel" },
] as const;

type View = (typeof VIEWS)[number]["value"];

export default function AnalyticsPage() {
  return (
    <Suspense>
      <AnalyticsContent />
    </Suspense>
  );
}

function AnalyticsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const tabParam = useSearchParams().get("tab");
  const view: View = VIEWS.some((v) => v.value === tabParam) ? (tabParam as View) : "overview";
  const setView = (next: View) => router.replace(next === "overview" ? pathname : `${pathname}?tab=${next}`);
  const range = useAnalyticsDateRange();
  const params = { start: range.start, end: range.end };

  const overview = useAnalyticsOverview(params);
  const growth = useGrowth({ ...params, bucket: range.bucket as AnalyticsBucket });
  const funnel = useFunnel(params);

  const o = overview.data;
  const single = (name: string, points?: Parameters<typeof mergeTimeSeries>[0][number]["points"]) =>
    mergeTimeSeries([{ name, color: seriesColor(0), points }]);
  const signups = single("Signups", growth.data?.signups);
  const active = single("Active users", growth.data?.activeUsers);
  const funnelPoints = (key: "asked" | "hit_paywall" | "paid") =>
    (funnel.data?.days ?? []).map((d) => ({ bucket: d.bucket, count: d[key] }));
  const flow = mergeTimeSeries([
    { name: "Asked a question", color: seriesColor(0), points: funnelPoints("asked") },
    { name: "Saw paywall", color: seriesColor(1), points: funnelPoints("hit_paywall") },
    { name: "Paid", color: seriesColor(2), points: funnelPoints("paid") },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-semibold text-foreground">Analytics</h1>
        <Tabs<DateRangePreset> items={DATE_RANGE_PRESETS} value={range.preset} onChange={range.setPreset} />
      </div>

      <Tabs<View> items={[...VIEWS]} value={view} onChange={setView} />

      {view === "overview" && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <StatTile label="Total users" value={formatNumber(o?.totalUsers)} loading={overview.isLoading} />
            <StatTile label="New users" value={formatNumber(o?.newUsers)} loading={overview.isLoading} />
            <StatTile label="Paying now" value={formatNumber(o?.activeSubscriptions)} loading={overview.isLoading} />
          </div>
          <Panel isLoading={growth.isLoading} error={growth.error} isEmpty={signups.isEmpty && active.isEmpty}>
            <div className="grid gap-8 lg:grid-cols-2">
              <Chart title="Signups">
                <AreaChart labels={signups.labels} series={signups.series} height={200} valueFormat={formatCompact} />
              </Chart>
              <Chart title="Active users">
                <AreaChart labels={active.labels} series={active.series} height={200} valueFormat={formatCompact} />
              </Chart>
            </div>
          </Panel>
        </div>
      )}

      {view === "funnel" && (
        <div className="space-y-4">
          <StatTile label="Total paid" value={formatNumber(funnel.data?.total_paid)} loading={funnel.isLoading} />
          <Panel isLoading={funnel.isLoading} error={funnel.error} isEmpty={flow.isEmpty}>
            <LineChart labels={flow.labels} series={flow.series} height={260} valueFormat={formatCompact} />
          </Panel>
        </div>
      )}
    </div>
  );
}

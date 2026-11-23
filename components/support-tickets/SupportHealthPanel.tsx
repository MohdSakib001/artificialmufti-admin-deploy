"use client";

import Card from "@/components/ui/Card";
import Alert from "@/components/ui/Alert";
import StatTile from "@/components/ui/charts/StatTile";
import BarChart from "@/components/ui/charts/BarChart";
import { useSupportHealth } from "@/hooks/analytics/useSupportHealth";
import { categoryLabel } from "@/services/analytics/analytics.types";
import { formatNumber } from "@/utils/format/number";

export default function SupportHealthPanel() {
  const { data, isLoading, error } = useSupportHealth();
  const ticketBars = (data?.ticketsByStatus ?? []).map((d) => ({ label: categoryLabel(d), value: d.count }));

  if (error) return <Alert variant="error" message={error} onDismiss={() => {}} />;

  return (
    <Card>
      <h2 className="text-base font-semibold text-foreground">Support health</h2>
      <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">
        <StatTile
          label="Avg resolution"
          value={data?.avgResolutionHours != null ? `${data.avgResolutionHours.toFixed(1)}h` : "—"}
          loading={isLoading}
        />
        <StatTile label="Bot resolved" value={formatNumber(data?.botResolved)} loading={isLoading} />
        <StatTile label="Escalated" value={formatNumber(data?.escalated)} loading={isLoading} />
      </div>
      {ticketBars.length > 0 && (
        <div className="mt-8">
          <p className="mb-3 text-sm font-medium text-foreground">Tickets by status</p>
          <div className="overflow-x-auto">
            <BarChart data={ticketBars} valueFormat={formatNumber} />
          </div>
        </div>
      )}
    </Card>
  );
}

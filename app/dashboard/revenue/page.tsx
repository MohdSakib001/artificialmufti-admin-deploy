"use client";

import Card from "@/components/ui/Card";
import Spinner from "@/components/ui/Spinner";
import Alert from "@/components/ui/Alert";
import { PaidUsersTable } from "@/components/analytics/PaidUsersSection";
import { usePaidUsers } from "@/hooks/analytics/usePaidUsers";
import { useAnalyticsDateRange } from "@/hooks/analytics/useAnalyticsDateRange";

export default function RevenuePage() {
  const range = useAnalyticsDateRange();
  const paidUsers = usePaidUsers({ start: range.start, end: range.end });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Revenue</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Everyone on Lite or Pro, with their store, renewal date and auto-renew state.
        </p>
      </div>
      <Card>
        {paidUsers.error ? (
          <Alert variant="error" message={paidUsers.error} onDismiss={() => {}} />
        ) : paidUsers.isLoading || !paidUsers.data ? (
          <div className="flex min-h-[220px] items-center justify-center">
            <Spinner label="Loading paid users" />
          </div>
        ) : (
          <PaidUsersTable data={paidUsers.data} />
        )}
      </Card>
    </div>
  );
}

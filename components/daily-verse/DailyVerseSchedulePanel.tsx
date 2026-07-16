"use client";

import Card from "@/components/ui/Card";
import Table, { type Column } from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import { useDailyVerseSchedule } from "@/hooks/daily-verse/useDailyVerseSchedule";
import { DailyVerseScheduleEntry } from "@/services/daily-verse/daily-verse.types";
import { formatDateTime } from "@/utils/format/date";

const COLUMNS: Column<DailyVerseScheduleEntry>[] = [
  {
    key: "active_on",
    label: "Day",
    // Rendered raw, not through formatDateTime: this is a UTC calendar date, not
    // an instant, and passing it through a local-time formatter would shift it a
    // day for anyone west of UTC.
    render: (value) => <span className="font-mono text-sm text-foreground">{String(value)}</span>,
  },
  {
    key: "verse",
    label: "Verse",
    render: (_value, row) =>
      row.verse ? (
        <div>
          <p className="text-sm text-foreground">{row.verse.surah_name}</p>
          <p className="text-xs font-mono text-subtle-foreground">
            {row.verse.verse_end > row.verse.verse_number
              ? `${row.verse.surah_number}:${row.verse.verse_number}-${row.verse.verse_end}`
              : `${row.verse.surah_number}:${row.verse.verse_number}`}
          </p>
        </div>
      ) : (
        <span className="text-sm text-subtle-foreground">—</span>
      ),
  },
  {
    key: "notified_at",
    label: "Push",
    render: (value) =>
      value ? (
        <span className="text-xs text-subtle-foreground">{formatDateTime(String(value))}</span>
      ) : (
        // No push means the cron didn't publish this day — either it was down and
        // a user's first open claimed the day instead, or Firebase is unconfigured.
        // The verse still showed; only the nudge was lost.
        <Badge variant="neutral">Not sent</Badge>
      ),
  },
];

export default function DailyVerseSchedulePanel() {
  const { schedule, total, totalPages, page, setPage, pageSize, isLoading, error } = useDailyVerseSchedule();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-foreground">Schedule</h2>
        <p className="text-xs text-subtle-foreground">
          A record of which verse ran on which day, newest first. Read-only: the rotation reads this history to decide
          what to show next, so pinning a date here would fight the picker rather than steer it.
        </p>
      </div>

      <Card>
        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<DailyVerseScheduleEntry>
            columns={COLUMNS}
            data={schedule}
            getRowKey={(row) => row.active_on}
            emptyMessage={isLoading ? "Loading schedule…" : "Nothing has been scheduled yet"}
          />
        </div>

        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          pageSize={pageSize}
          onPageChange={setPage}
          disabled={isLoading}
          className="mt-4"
        />
      </Card>
    </div>
  );
}

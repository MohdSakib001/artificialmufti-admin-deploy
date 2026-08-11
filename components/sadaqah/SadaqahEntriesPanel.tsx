"use client";

import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Table, { type Column } from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import Spinner from "@/components/ui/Spinner";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import { useSadaqahEntries } from "@/hooks/sadaqah/useSadaqahEntries";
import { SADAQAH_TYPES, SadaqahEntry } from "@/services/sadaqah/sadaqah.types";
import { formatDateTime } from "@/utils/format/date";

const COLUMNS: Column<SadaqahEntry>[] = [
  {
    key: "user_id",
    label: "User",
    render: (value) => (
      <span className="font-mono text-xs" title={String(value)}>
        {String(value).slice(0, 8)}…
      </span>
    ),
  },
  {
    key: "type",
    label: "Type",
    render: (value) => <Badge variant="neutral">{String(value)}</Badge>,
  },
  {
    key: "recorded_on",
    label: "Day",
    // Rendered raw: it's a UTC calendar date, not an instant, and a local-time
    // formatter would shift it a day for anyone west of UTC.
    render: (value) => <span className="font-mono text-sm text-foreground">{String(value)}</span>,
  },
  {
    key: "created_at",
    label: "Recorded",
    render: (value) => <span className="text-xs text-subtle-foreground">{formatDateTime(String(value))}</span>,
  },
];

export default function SadaqahEntriesPanel() {
  const {
    entries,
    total,
    totalPages,
    page,
    setPage,
    pageSize,
    userId,
    setUserId,
    type,
    setType,
    isSearchPending,
    isLoading,
    error,
  } = useSadaqahEntries();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-foreground">Entries</h2>
        <p className="text-xs text-subtle-foreground">
          Read-only. There is no edit or delete here on purpose — a sadaqah log is a record of someone&apos;s
          charity, and changing it would rewrite a personal record with no way for its owner to notice. Amounts
          are never collected: recording is a single tap.
        </p>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <div className="min-w-[260px] flex-1">
            <Input
              label="User ID"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Filter by user ID…"
            />
          </div>

          <div className="min-w-[160px]">
            <label htmlFor="sadaqah-type-filter" className="mb-1.5 block text-sm font-medium text-foreground">
              Type
            </label>
            <select
              id="sadaqah-type-filter"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="">All types</option>
              {SADAQAH_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {isSearchPending && <Spinner label="Searching" />}
        </div>

        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<SadaqahEntry>
            columns={COLUMNS}
            data={entries}
            getRowKey={(row) => `${row.user_id}-${row.type}-${row.recorded_on}`}
            emptyMessage={isLoading ? "Loading entries…" : "No entries found"}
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

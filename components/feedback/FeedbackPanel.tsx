"use client";

import Card from "@/components/ui/Card";
import Table, { type Column } from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import { useFeedbackList } from "@/hooks/feedback/useFeedbackList";
import { FEEDBACK_RATINGS, Feedback } from "@/services/feedback/feedback.types";
import { formatDateTime } from "@/utils/format/date";

/** 4–5 is a promoter, 3 is lukewarm, 1–2 is the one you want to read first. */
function ratingVariant(rating: number) {
  if (rating >= 4) return "success" as const;
  if (rating === 3) return "warning" as const;
  return "error" as const;
}

const COLUMNS: Column<Feedback>[] = [
  {
    key: "rating",
    label: "Rating",
    render: (value) => (
      <Badge variant={ratingVariant(Number(value))}>{"★".repeat(Number(value))}</Badge>
    ),
  },
  {
    key: "message",
    label: "Message",
    render: (value) =>
      value ? (
        <span className="block max-w-xl whitespace-pre-wrap text-sm text-foreground">{String(value)}</span>
      ) : (
        <span className="text-xs text-subtle-foreground">— rating only</span>
      ),
  },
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
    key: "created_at",
    label: "Sent",
    render: (value) => <span className="text-xs text-subtle-foreground">{formatDateTime(String(value))}</span>,
  },
];

export default function FeedbackPanel() {
  const { feedback, total, totalPages, page, setPage, pageSize, rating, setRating, isLoading, error } =
    useFeedbackList();

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-[160px]">
          <label htmlFor="feedback-rating-filter" className="mb-1.5 block text-sm font-medium text-foreground">
            Rating
          </label>
          <select
            id="feedback-rating-filter"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="">All ratings</option>
            {FEEDBACK_RATINGS.map((r) => (
              <option key={r} value={r}>
                {r} star{r === 1 ? "" : "s"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}

      <div aria-busy={isLoading} aria-live="polite">
        <Table<Feedback>
          columns={COLUMNS}
          data={feedback}
          getRowKey={(row) => row.id}
          emptyMessage={isLoading ? "Loading feedback…" : "No feedback yet"}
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
  );
}

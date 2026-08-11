"use client";

import Card from "@/components/ui/Card";
import Table, { Column } from "@/components/ui/Table";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import { useFiqhRulings } from "@/hooks/fiqh/useFiqhRulings";
import { FiqhRuling } from "@/services/fiqh/fiqh.types";

const COLUMNS: Column<FiqhRuling>[] = [
  { key: "sort_order", label: "Order" },
  {
    key: "label",
    label: "Ruling",
    render: (_value, row) => (
      <div>
        <p className="font-medium text-foreground">{row.label}</p>
        <p className="text-xs text-subtle-foreground">{row.id}</p>
      </div>
    ),
  },
  {
    key: "description",
    label: "Meaning",
    render: (value) => <p className="max-w-md text-sm text-subtle-foreground">{String(value)}</p>,
  },
  {
    key: "tone",
    label: "Tone",
    render: (value) => <span className="text-xs font-mono">{String(value)}</span>,
  },
  {
    key: "is_active",
    label: "Status",
    render: (_value, row) => (
      <Badge variant={row.is_active ? "success" : "neutral"}>{row.is_active ? "Active" : "Retired"}</Badge>
    ),
  },
];

export default function FiqhRulingsPanel() {
  const { rulings, isLoading, error } = useFiqhRulings();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-foreground">Rulings</h2>
        <p className="text-xs text-subtle-foreground">
          Read-only. The seven ruling classes are settled Islamic taxonomy rather than editorial content, so
          there is no way to add or edit one here — an eighth ruling would be a correctness problem, not a new
          option. <span className="font-medium">Tone</span> is a semantic name the app maps to its own theme
          colours, which is why no colour is stored.
        </p>
      </div>

      <Card>
        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<FiqhRuling>
            columns={COLUMNS}
            data={rulings}
            getRowKey={(row) => row.id}
            emptyMessage={isLoading ? "Loading rulings…" : "No rulings found"}
          />
        </div>
      </Card>
    </div>
  );
}

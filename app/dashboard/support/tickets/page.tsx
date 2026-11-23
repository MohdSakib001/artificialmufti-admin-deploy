"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Table, { type Column } from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import Pagination from "@/components/ui/Pagination";
import Drawer from "@/components/ui/Drawer";
import Spinner from "@/components/ui/Spinner";
import Alert from "@/components/ui/Alert";
import RadioGroup from "@/components/ui/RadioGroup";
import CopyButton from "@/components/ui/CopyButton";
import TicketRepliesPanel from "@/components/support-tickets/TicketRepliesPanel";
import SupportHealthPanel from "@/components/support-tickets/SupportHealthPanel";
import { useTickets, type TicketStatusFilter } from "@/hooks/support-tickets/useTickets";
import { useTicketCounts } from "@/hooks/support-tickets/useTicketCounts";
import { useTicketDetail } from "@/hooks/support-tickets/useTicketDetail";
import { useUpdateTicketStatus } from "@/hooks/support-tickets/useUpdateTicketStatus";
import { SupportTicketListItem, TicketStatus } from "@/services/support-tickets/support-ticket.types";
import { formatDateTime } from "@/utils/format/date";

const TICKET_STATUS_VARIANT: Record<TicketStatus, "success" | "warning" | "error" | "neutral" | "info"> = {
  open: "info",
  in_review: "warning",
  resolved: "success",
  closed: "neutral",
};

const STATUS_OPTIONS: { label: string; value: TicketStatus }[] = [
  { label: "Open", value: "open" },
  { label: "In review", value: "in_review" },
  { label: "Resolved", value: "resolved" },
  { label: "Closed", value: "closed" },
];

export default function SupportTicketsPage() {
  const {
    tickets,
    total,
    totalPages,
    page,
    setPage,
    pageSize,
    search,
    setSearch,
    isSearchPending,
    status,
    setStatus,
    isLoading,
    error,
    reload,
  } = useTickets();

  const { counts, reload: reloadCounts } = useTicketCounts();

  const [viewTicketNumber, setViewTicketNumber] = useState<string | null>(null);
  const { detail, isLoading: isDetailLoading, error: detailError, reload: reloadDetail } =
    useTicketDetail(viewTicketNumber);
  const { isUpdating, updateStatus } = useUpdateTicketStatus();
  const [statusError, setStatusError] = useState<string | null>(null);

  const closeDrawer = () => setViewTicketNumber(null);

  const refreshAll = () => {
    reload();
    reloadCounts();
    reloadDetail();
  };

  const handleStatusChange = async (next: TicketStatus) => {
    if (!detail) return;
    setStatusError(null);
    const response = await updateStatus(detail.ticket_number, { status: next });
    if (response.success) {
      refreshAll();
    } else {
      setStatusError(response.error ?? "Failed to update status");
    }
  };

  const filterOptions: { label: string; value: TicketStatusFilter }[] = [
    { label: `All${counts ? ` (${counts.all})` : ""}`, value: "all" },
    { label: `Open${counts ? ` (${counts.open})` : ""}`, value: "open" },
    { label: `In review${counts ? ` (${counts.in_review})` : ""}`, value: "in_review" },
    { label: `Resolved${counts ? ` (${counts.resolved})` : ""}`, value: "resolved" },
    { label: `Closed${counts ? ` (${counts.closed})` : ""}`, value: "closed" },
  ];

  const COLUMNS: Column<SupportTicketListItem>[] = [
    {
      key: "ticket_number",
      label: "Ticket #",
      render: (value) => (
        <span className="inline-flex items-center gap-0.5 font-medium text-foreground">
          {String(value)}
          <CopyButton value={String(value)} label="Copy ticket number" />
        </span>
      ),
    },
    { key: "user", label: "User", render: (_value, row) => row.user?.email ?? "—" },
    { key: "category", label: "Category", render: (value) => <Badge variant="neutral">{String(value)}</Badge> },
    {
      key: "status",
      label: "Status",
      render: (value) => (
        <Badge variant={TICKET_STATUS_VARIANT[value as TicketStatus]}>{String(value)}</Badge>
      ),
    },
    { key: "created_at", label: "Created", render: (value) => formatDateTime(value as string) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-foreground">Support Tickets</h1>
      </div>

      <SupportHealthPanel />

      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="flex-1 min-w-[220px] max-w-sm">
            <label htmlFor="ticket-search" className="sr-only">
              Search tickets
            </label>
            <Input
              id="ticket-search"
              type="search"
              placeholder="Search by ticket #, category, description, transaction ID, or contact email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <RadioGroup name="ticket-status-filter" options={filterOptions} value={status} onChange={setStatus} />
          {isSearchPending && <Spinner label="Searching" />}
        </div>

        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<SupportTicketListItem>
            columns={COLUMNS}
            data={tickets}
            getRowKey={(row) => row.ticket_number}
            onRowClick={(row) => setViewTicketNumber(row.ticket_number)}
            emptyMessage={isLoading ? "Loading tickets…" : "No tickets found"}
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

      <Drawer open={viewTicketNumber !== null} onClose={closeDrawer} title={viewTicketNumber ?? "Ticket"}>
        {isDetailLoading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner label="Loading ticket" />
          </div>
        ) : detailError ? (
          <Alert variant="error" message={detailError} onDismiss={closeDrawer} />
        ) : detail ? (
          <div className="flex flex-col gap-6">
            <div className="rounded-lg border border-border divide-y divide-border">
              <div className="flex items-start justify-between gap-4 px-3 py-2 text-sm">
                <span className="text-muted-foreground shrink-0">Ticket #</span>
                <span className="inline-flex items-center gap-0.5 text-foreground text-right break-all">
                  {detail.ticket_number}
                  <CopyButton value={detail.ticket_number} label="Copy ticket number" />
                </span>
              </div>
              <div className="flex items-start justify-between gap-4 px-3 py-2 text-sm">
                <span className="text-muted-foreground shrink-0">Category</span>
                <span className="text-foreground text-right break-all">{detail.category}</span>
              </div>
              <div className="flex items-start justify-between gap-4 px-3 py-2 text-sm">
                <span className="text-muted-foreground shrink-0">Description</span>
                <span className="text-foreground text-right break-words">{detail.description}</span>
              </div>
              <div className="flex items-start justify-between gap-4 px-3 py-2 text-sm">
                <span className="text-muted-foreground shrink-0">Transaction ID</span>
                <span className="inline-flex items-center gap-0.5 text-foreground text-right break-all">
                  {detail.transaction_id ?? "—"}
                  {detail.transaction_id && <CopyButton value={detail.transaction_id} label="Copy transaction ID" />}
                </span>
              </div>
              <div className="flex items-start justify-between gap-4 px-3 py-2 text-sm">
                <span className="text-muted-foreground shrink-0">Contact email</span>
                <span className="text-foreground text-right break-all">{detail.contact_email ?? "—"}</span>
              </div>
              <div className="flex items-start justify-between gap-4 px-3 py-2 text-sm">
                <span className="text-muted-foreground shrink-0">User</span>
                <span className="text-foreground text-right break-all">{detail.user?.email ?? "—"}</span>
              </div>
              <div className="flex items-start justify-between gap-4 px-3 py-2 text-sm">
                <span className="text-muted-foreground shrink-0">Created</span>
                <span className="text-foreground text-right">{formatDateTime(detail.created_at)}</span>
              </div>
            </div>

            {statusError && <Alert variant="error" message={statusError} onDismiss={() => setStatusError(null)} />}

            <RadioGroup
              name="ticket-status"
              label="Status"
              value={detail.status}
              onChange={handleStatusChange}
              options={STATUS_OPTIONS}
              className={isUpdating ? "opacity-60 pointer-events-none" : ""}
            />

            <div className="border-t border-border pt-5">
              <h3 className="text-sm font-semibold text-foreground mb-3">Replies</h3>
              <TicketRepliesPanel ticket={detail} onReplySent={refreshAll} />
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}

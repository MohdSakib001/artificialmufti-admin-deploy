"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Table, { type Column } from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import Drawer from "@/components/ui/Drawer";
import Spinner from "@/components/ui/Spinner";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { PencilIcon, TrashIcon } from "@/components/ui/icons";
import TasbeehSessionForm from "@/components/tasbeeh-sessions/TasbeehSessionForm";
import { useTasbeehSessions } from "@/hooks/tasbeeh-sessions/useTasbeehSessions";
import { useDeleteTasbeehSession } from "@/hooks/tasbeeh-sessions/useDeleteTasbeehSession";
import { TasbeehSession } from "@/services/tasbeeh-sessions/tasbeeh-session.types";
import { formatDateTime } from "@/utils/format/date";

type DrawerState = { mode: "create" } | { mode: "edit"; session: TasbeehSession } | null;

export default function TasbeehSessionsPage() {
  const {
    sessions,
    total,
    totalPages,
    page,
    setPage,
    pageSize,
    search,
    setSearch,
    userId,
    setUserId,
    isSearchPending,
    isLoading,
    error,
    reload,
  } = useTasbeehSessions();

  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<TasbeehSession | null>(null);
  const { isDeleting, deleteSession } = useDeleteTasbeehSession();

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteSession(pendingDelete.id);
    setPendingDelete(null);
    if (response.success) {
      reload();
    } else {
      setDeleteError(response.error ?? "Failed to delete session");
    }
  };

  const COLUMNS: Column<TasbeehSession>[] = [
    {
      key: "name",
      label: "Name",
      render: (value) => <span className="font-medium text-foreground">{String(value)}</span>,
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
    { key: "target", label: "Target" },
    { key: "count", label: "Count" },
    { key: "cycles", label: "Cycles" },
    { key: "total_taps", label: "Total Taps" },
    { key: "created_at", label: "Created", render: (value) => formatDateTime(value as string) },
    {
      key: "id",
      label: "Actions",
      render: (_value, row) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <IconButton label="Edit session" onClick={() => setDrawer({ mode: "edit", session: row })}>
            <PencilIcon />
          </IconButton>
          <IconButton
            label="Delete session"
            variant="danger"
            onClick={() => setPendingDelete(row)}
            disabled={isDeleting}
          >
            <TrashIcon />
          </IconButton>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-foreground">Tasbeeh Sessions</h1>
        <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
          + New Session
        </Button>
      </div>

      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 max-w-sm">
            <label htmlFor="session-search" className="sr-only">
              Search sessions by name
            </label>
            <Input
              id="session-search"
              type="search"
              placeholder="Search by name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-64">
            <label htmlFor="session-user-filter" className="sr-only">
              Filter by user ID
            </label>
            <Input
              id="session-user-filter"
              placeholder="Filter by user ID…"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </div>
          {isSearchPending && <Spinner label="Searching" />}
        </div>

        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}
        {deleteError && (
          <Alert variant="error" message={deleteError} onDismiss={() => setDeleteError(null)} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<TasbeehSession>
            columns={COLUMNS}
            data={sessions}
            getRowKey={(row) => row.id}
            onRowClick={(row) => setDrawer({ mode: "edit", session: row })}
            emptyMessage={isLoading ? "Loading sessions…" : "No sessions found"}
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

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Tasbeeh Session">
        <TasbeehSessionForm
          session={null}
          onSaved={() => {
            closeDrawer();
            reload();
          }}
        />
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Tasbeeh Session">
        {drawer?.mode === "edit" && (
          <TasbeehSessionForm
            session={drawer.session}
            onSaved={() => {
              closeDrawer();
              reload();
            }}
          />
        )}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete session"
        message={`Delete "${pendingDelete?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

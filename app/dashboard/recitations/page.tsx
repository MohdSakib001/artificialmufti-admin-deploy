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
import RecitationForm from "@/components/recitations/RecitationForm";
import { useRecitations } from "@/hooks/recitations/useRecitations";
import { useRecitationDetail } from "@/hooks/recitations/useRecitationDetail";
import { useDeleteRecitation } from "@/hooks/recitations/useDeleteRecitation";
import { RecitationListItem } from "@/services/recitations/recitation.types";
import { formatDuration } from "@/utils/format/duration";

type DrawerState = { mode: "create" } | { mode: "edit"; surahNumber: number } | null;

export default function RecitationsPage() {
  const {
    recitations,
    total,
    totalPages,
    page,
    setPage,
    pageSize,
    search,
    setSearch,
    isSearchPending,
    isLoading,
    error,
    reload,
  } = useRecitations();

  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<RecitationListItem | null>(null);
  const { isDeleting, deleteRecitation } = useDeleteRecitation();

  const editSurahNumber = drawer?.mode === "edit" ? drawer.surahNumber : null;
  const { detail: editDetail, isLoading: isEditLoading, error: editError } = useRecitationDetail(editSurahNumber);

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteRecitation(pendingDelete.surah_number);
    setPendingDelete(null);
    if (response.success) {
      reload();
    } else {
      setDeleteError(response.error ?? "Failed to delete recitation");
    }
  };

  const COLUMNS: Column<RecitationListItem>[] = [
    {
      key: "surah_number",
      label: "#",
      render: (value) => <span className="tabular-nums text-foreground">{String(value)}</span>,
    },
    {
      key: "surah_english_name",
      label: "Surah",
      render: (value) => <span className="font-medium text-foreground">{String(value)}</span>,
    },
    { key: "surah_name", label: "Arabic Name", render: (value) => <span dir="rtl">{String(value)}</span> },
    { key: "duration_sec", label: "Duration", render: (value) => formatDuration(value as number) },
    {
      key: "actions",
      label: "Actions",
      render: (_value, row) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <IconButton
            label="Edit recitation"
            onClick={() => setDrawer({ mode: "edit", surahNumber: row.surah_number })}
          >
            <PencilIcon />
          </IconButton>
          <IconButton
            label="Delete recitation"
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
        <h1 className="text-xl font-semibold text-foreground">Recitations</h1>
        <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
          + New Recitation
        </Button>
      </div>

      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 max-w-sm">
            <label htmlFor="recitation-search" className="sr-only">
              Search recitations by surah number or name
            </label>
            <Input
              id="recitation-search"
              type="search"
              placeholder="Search by surah number or name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {isSearchPending && <Spinner label="Searching" />}
        </div>

        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}
        {deleteError && (
          <Alert variant="error" message={deleteError} onDismiss={() => setDeleteError(null)} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<RecitationListItem>
            columns={COLUMNS}
            data={recitations}
            getRowKey={(row) => row.surah_number}
            onRowClick={(row) => setDrawer({ mode: "edit", surahNumber: row.surah_number })}
            emptyMessage={isLoading ? "Loading recitations…" : "No recitations found"}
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

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Recitation">
        <RecitationForm
          recitation={null}
          onSaved={() => {
            closeDrawer();
            reload();
          }}
        />
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Recitation">
        {isEditLoading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner label="Loading recitation" />
          </div>
        ) : editError ? (
          <Alert variant="error" message={editError} onDismiss={closeDrawer} />
        ) : editDetail ? (
          <RecitationForm
            recitation={editDetail}
            onSaved={() => {
              closeDrawer();
              reload();
            }}
          />
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete recitation"
        message={`Delete Surah ${pendingDelete?.surah_number} — ${pendingDelete?.surah_english_name}? This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

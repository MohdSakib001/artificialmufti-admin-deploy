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
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { PencilIcon, TrashIcon } from "@/components/ui/icons";
import RadioGroup from "@/components/ui/RadioGroup";
import MuslimNameForm from "@/components/muslim-names/MuslimNameForm";
import { useMuslimNames } from "@/hooks/muslim-names/useMuslimNames";
import { useDeleteMuslimName } from "@/hooks/muslim-names/useDeleteMuslimName";
import { MuslimName } from "@/services/muslim-names/muslim-name.types";
import { formatDateTime } from "@/utils/format/date";

const GENDER_FILTER_OPTIONS = [
  { label: "All", value: "all" as const },
  { label: "Male", value: "male" as const },
  { label: "Female", value: "female" as const },
];

type DrawerState = { mode: "create" } | { mode: "edit"; name: MuslimName } | null;

export default function MuslimNamesPage() {
  const {
    names,
    total,
    totalPages,
    page,
    setPage,
    pageSize,
    search,
    setSearch,
    gender,
    setGender,
    isSearchPending,
    isLoading,
    error,
    reload,
  } = useMuslimNames();

  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<MuslimName | null>(null);
  const { isDeleting, deleteName } = useDeleteMuslimName();

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteName(pendingDelete.id);
    setPendingDelete(null);
    if (response.success) {
      reload();
    } else {
      setDeleteError(response.error ?? "Failed to delete name");
    }
  };

  const COLUMNS: Column<MuslimName>[] = [
    {
      key: "english_name",
      label: "English Name",
      render: (value) => <span className="font-medium text-foreground">{String(value)}</span>,
    },
    { key: "arabic_name", label: "Arabic Name", render: (value) => <span dir="rtl">{String(value)}</span> },
    {
      key: "meaning",
      label: "Meaning",
      render: (value) => <span className="block max-w-xs truncate">{String(value)}</span>,
    },
    {
      key: "gender",
      label: "Gender",
      render: (value) => (
        <Badge variant={value === "male" ? "info" : "neutral"}>{value === "male" ? "Male" : "Female"}</Badge>
      ),
    },
    { key: "created_at", label: "Created", render: (value) => formatDateTime(value as string) },
    {
      key: "id",
      label: "Actions",
      render: (_value, row) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <IconButton label="Edit name" onClick={() => setDrawer({ mode: "edit", name: row })}>
            <PencilIcon />
          </IconButton>
          <IconButton
            label="Delete name"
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
        <h1 className="text-xl font-semibold text-foreground">Muslim Names</h1>
        <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
          + New Name
        </Button>
      </div>

      <Card>
        <div className="flex flex-col gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 max-w-sm">
              <label htmlFor="name-search" className="sr-only">
                Search names by English name, Arabic name, or meaning
              </label>
              <Input
                id="name-search"
                type="search"
                placeholder="Search by name or meaning…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {isSearchPending && <Spinner label="Searching" />}
          </div>
          <RadioGroup name="gender-filter" options={GENDER_FILTER_OPTIONS} value={gender} onChange={setGender} />
        </div>

        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}
        {deleteError && (
          <Alert variant="error" message={deleteError} onDismiss={() => setDeleteError(null)} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<MuslimName>
            columns={COLUMNS}
            data={names}
            getRowKey={(row) => row.id}
            onRowClick={(row) => setDrawer({ mode: "edit", name: row })}
            emptyMessage={isLoading ? "Loading names…" : "No names found"}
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

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Muslim Name">
        <MuslimNameForm
          name={null}
          onSaved={() => {
            closeDrawer();
            reload();
          }}
        />
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Muslim Name">
        {drawer?.mode === "edit" && (
          <MuslimNameForm
            name={drawer.name}
            onSaved={() => {
              closeDrawer();
              reload();
            }}
          />
        )}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete name"
        message={`Delete "${pendingDelete?.english_name}"? This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

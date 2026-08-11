"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import Badge from "@/components/ui/Badge";
import Table, { Column } from "@/components/ui/Table";
import Drawer from "@/components/ui/Drawer";
import Alert from "@/components/ui/Alert";
import Spinner from "@/components/ui/Spinner";
import Pagination from "@/components/ui/Pagination";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { PencilIcon, TrashIcon } from "@/components/ui/icons";
import DuaForm from "@/components/duas/DuaForm";
import { useDuas } from "@/hooks/duas/useDuas";
import { useDuaCategories } from "@/hooks/duas/useDuaCategories";
import { useDeleteDua } from "@/hooks/duas/useDeleteDua";
import { Dua } from "@/services/duas/dua.types";

type DrawerState = { mode: "create" } | { mode: "edit"; dua: Dua } | null;

const SELECT_CLASS = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground";

export default function DuasPanel() {
  const {
    duas,
    total,
    totalPages,
    page,
    setPage,
    pageSize,
    search,
    setSearch,
    categoryId,
    setCategoryId,
    isSearchPending,
    isLoading,
    error,
    addDua,
    replaceDua,
    removeDua,
  } = useDuas();

  // Only used to label rows and populate the filter; a failure here must not block
  // the duas table, so its error state is deliberately ignored.
  const { categories } = useDuaCategories();

  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Dua | null>(null);
  const { isDeleting, deleteDua } = useDeleteDua();

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteDua(pendingDelete.id);
    if (response.success) {
      removeDua(pendingDelete.id);
    } else {
      setDeleteError(response.error ?? "Failed to delete dua");
    }
    setPendingDelete(null);
  };

  const columns: Column<Dua>[] = [
    {
      key: "title",
      label: "Dua",
      render: (_value, row) => (
        <div className="max-w-md">
          <p className="font-medium text-foreground">{row.title}</p>
          <p className="truncate text-xs text-subtle-foreground">{row.english_meaning}</p>
        </div>
      ),
    },
    {
      key: "category_id",
      label: "Category",
      render: (value, row) => (
        <span className="text-sm text-foreground">{row.category?.label ?? String(value)}</span>
      ),
    },
    {
      key: "reference",
      label: "Source",
      render: (_value, row) => (
        <span className="text-xs text-subtle-foreground">
          {[row.source, row.reference].filter(Boolean).join(" · ") || "—"}
        </span>
      ),
    },
    {
      key: "authenticity",
      label: "Grade",
      render: (value) =>
        value ? <Badge variant="info">{String(value)}</Badge> : <span className="text-xs text-subtle-foreground">—</span>,
    },
    {
      key: "is_active",
      label: "Status",
      render: (_value, row) => (
        <Badge variant={row.is_active ? "success" : "neutral"}>{row.is_active ? "Active" : "Retired"}</Badge>
      ),
    },
    {
      key: "actions",
      label: "",
      render: (_value, row) => (
        <div className="flex items-center justify-end gap-1">
          <IconButton label="Edit dua" onClick={() => setDrawer({ mode: "edit", dua: row })}>
            <PencilIcon />
          </IconButton>
          <IconButton label="Delete dua" variant="danger" onClick={() => setPendingDelete(row)}>
            <TrashIcon />
          </IconButton>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">Duas</h2>
          <p className="text-xs text-subtle-foreground">
            Create one inactive to draft and review it first. Retiring with the Active toggle hides it from the
            app without deleting it.
          </p>
        </div>
        <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
          + New Dua
        </Button>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1">
            <Input
              label="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Title, meaning, transliteration or Arabic…"
            />
          </div>

          <div className="min-w-[160px]">
            <label htmlFor="dua-category-filter" className="mb-1.5 block text-sm font-medium text-foreground">
              Category
            </label>
            <select
              id="dua-category-filter"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {isSearchPending && <Spinner label="Searching" />}
        </div>

        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}
        {deleteError && (
          <Alert variant="error" message={deleteError} onDismiss={() => setDeleteError(null)} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<Dua>
            columns={columns}
            data={duas}
            getRowKey={(row) => row.id}
            emptyMessage={isLoading ? "Loading duas…" : "No duas found"}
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

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Dua">
        {drawer?.mode === "create" && (
          <DuaForm
            dua={null}
            categories={categories}
            onSaved={(created) => {
              closeDrawer();
              addDua(created);
            }}
          />
        )}
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Dua">
        {drawer?.mode === "edit" && (
          <DuaForm
            dua={drawer.dua}
            categories={categories}
            onSaved={(updated) => {
              closeDrawer();
              replaceDua(updated);
            }}
          />
        )}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete dua"
        message={`Delete "${pendingDelete?.title}"? Prefer retiring it (uncheck Active) to hide it from the app while keeping the record.`}
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

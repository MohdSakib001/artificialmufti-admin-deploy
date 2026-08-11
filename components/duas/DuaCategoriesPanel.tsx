"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import Badge from "@/components/ui/Badge";
import Table, { Column } from "@/components/ui/Table";
import Drawer from "@/components/ui/Drawer";
import Alert from "@/components/ui/Alert";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { PencilIcon, TrashIcon } from "@/components/ui/icons";
import DuaCategoryForm from "@/components/duas/DuaCategoryForm";
import { useDuaCategories } from "@/hooks/duas/useDuaCategories";
import { useDeleteDuaCategory } from "@/hooks/duas/useDeleteDuaCategory";
import { DuaCategory } from "@/services/duas/dua.types";

type DrawerState = { mode: "create" } | { mode: "edit"; category: DuaCategory } | null;

export default function DuaCategoriesPanel() {
  const { categories, isLoading, error, addCategory, replaceCategory, removeCategory } = useDuaCategories();
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<DuaCategory | null>(null);
  const { isDeleting, deleteCategory } = useDeleteDuaCategory();

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteCategory(pendingDelete.id);
    if (response.success) {
      removeCategory(pendingDelete.id);
    } else {
      // The API refuses to delete a category that still has duas and says so.
      setDeleteError(response.error ?? "Failed to delete category");
    }
    setPendingDelete(null);
  };

  const columns: Column<DuaCategory>[] = [
    { key: "sort_order", label: "Order" },
    {
      key: "label",
      label: "Category",
      render: (_value, row) => (
        <div>
          <p className="font-medium text-foreground">{row.label}</p>
          <p className="text-xs text-subtle-foreground">{row.id}</p>
        </div>
      ),
    },
    { key: "icon", label: "Icon", render: (_value, row) => <span className="text-xs font-mono">{row.icon}</span> },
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
          <IconButton label="Edit category" onClick={() => setDrawer({ mode: "edit", category: row })}>
            <PencilIcon />
          </IconButton>
          <IconButton label="Delete category" variant="danger" onClick={() => setPendingDelete(row)}>
            <TrashIcon />
          </IconButton>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-foreground">Categories</h2>
        <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
          + New Category
        </Button>
      </div>

      <Card>
        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}
        {deleteError && (
          <Alert variant="error" message={deleteError} onDismiss={() => setDeleteError(null)} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          {isLoading ? (
            <p className="py-12 text-center text-sm text-subtle-foreground">Loading categories...</p>
          ) : (
            <Table
              columns={columns}
              data={categories}
              getRowKey={(row) => row.id}
              emptyMessage="No dua categories found"
            />
          )}
        </div>
      </Card>

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Dua Category">
        {drawer?.mode === "create" && (
          <DuaCategoryForm
            category={null}
            onSaved={(created) => {
              closeDrawer();
              addCategory(created);
            }}
          />
        )}
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Dua Category">
        {drawer?.mode === "edit" && (
          <DuaCategoryForm
            category={drawer.category}
            onSaved={(updated) => {
              closeDrawer();
              replaceCategory(updated);
            }}
          />
        )}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete dua category"
        message={`Delete "${pendingDelete?.label}"? This only works if no duas are filed under it — otherwise deactivate it instead, which hides it from the app's grid while keeping those duas intact.`}
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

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
import ZakaatCategoryForm from "@/components/zakaat/ZakaatCategoryForm";
import { useZakaatCategories } from "@/hooks/zakaat/useZakaatCategories";
import { useDeleteZakaatCategory } from "@/hooks/zakaat/useDeleteZakaatCategory";
import { ZakaatCategory } from "@/services/zakaat/zakaat.types";

type DrawerState = { mode: "create" } | { mode: "edit"; category: ZakaatCategory } | null;

export default function ZakaatCategoriesPanel() {
  const { categories, isLoading, error, addCategory, replaceCategory, removeCategory } = useZakaatCategories();
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ZakaatCategory | null>(null);
  const { isDeleting, deleteCategory } = useDeleteZakaatCategory();

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteCategory(pendingDelete.id);
    if (response.success) {
      removeCategory(pendingDelete.id);
    } else {
      // The API refuses to delete a category that still has assets filed under
      // it and says so — surface that message rather than a generic failure.
      setDeleteError(response.error ?? "Failed to delete category");
    }
    setPendingDelete(null);
  };

  const columns: Column<ZakaatCategory>[] = [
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
      key: "zakaatable",
      label: "Treatment",
      render: (_value, row) => (
        <Badge variant={row.zakaatable ? "success" : "neutral"}>{row.zakaatable ? "Asset" : "Liability"}</Badge>
      ),
    },
    {
      key: "is_active",
      label: "Status",
      render: (_value, row) => (
        <Badge variant={row.is_active ? "success" : "neutral"}>{row.is_active ? "Active" : "Inactive"}</Badge>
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
              emptyMessage="No zakaat categories found"
            />
          )}
        </div>
      </Card>

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Zakaat Category">
        {drawer?.mode === "create" && (
          <ZakaatCategoryForm
            category={null}
            onSaved={(created) => {
              closeDrawer();
              addCategory(created);
            }}
          />
        )}
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Zakaat Category">
        {drawer?.mode === "edit" && (
          <ZakaatCategoryForm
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
        title="Delete zakaat category"
        message={`Delete "${pendingDelete?.label}"? This only works if no user has assets filed under it — otherwise deactivate it instead, which hides it from the app while keeping existing assets intact.`}
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

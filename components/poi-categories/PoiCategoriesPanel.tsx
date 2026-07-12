"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import CopyButton from "@/components/ui/CopyButton";
import Badge from "@/components/ui/Badge";
import Table, { Column } from "@/components/ui/Table";
import Drawer from "@/components/ui/Drawer";
import Alert from "@/components/ui/Alert";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { PencilIcon, TrashIcon } from "@/components/ui/icons";
import PoiCategoryForm from "@/components/poi-categories/PoiCategoryForm";
import { usePoiCategories } from "@/hooks/poi-categories/usePoiCategories";
import { useDeletePoiCategory } from "@/hooks/poi-categories/useDeletePoiCategory";
import { useTogglePoiCategoryActive } from "@/hooks/poi-categories/useTogglePoiCategoryActive";
import { PoiCategory } from "@/services/poi-categories/poi-category.types";

type DrawerState = { mode: "create" } | { mode: "edit"; category: PoiCategory } | null;

export default function PoiCategoriesPanel() {
  const { categories, isLoading, error, addCategory, replaceCategory, removeCategory } = usePoiCategories();
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PoiCategory | null>(null);
  const { isDeleting, deleteCategory } = useDeletePoiCategory();
  const { isToggling, setActive } = useTogglePoiCategoryActive();

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteCategory(pendingDelete.id);
    if (response.success) {
      removeCategory(pendingDelete.id);
    } else {
      setDeleteError(response.error ?? "Failed to delete category");
    }
    setPendingDelete(null);
  };

  const toggleActive = async (category: PoiCategory) => {
    setToggleError(null);
    const response = await setActive(category.id, !category.is_active);
    if (response.success && response.data) {
      replaceCategory(response.data);
    } else {
      setToggleError(response.error ?? "Failed to update category");
    }
  };

  const columns: Column<PoiCategory>[] = [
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
    {
      key: "is_active",
      label: "Status",
      render: (_value, row) => <Badge variant={row.is_active ? "success" : "neutral"}>{row.is_active ? "Active" : "Inactive"}</Badge>,
    },
    {
      key: "google_included_type",
      label: "Type / Filter",
      render: (_value, row) => (
        <div className="flex flex-col gap-1 max-w-xs">
          {row.google_included_type && (
            <div className="flex items-center gap-1">
              <span className="truncate text-xs">{row.google_included_type}</span>
              <CopyButton value={row.google_included_type} label="Copy Google type" />
            </div>
          )}
          {row.overpass_filter && (
            <div className="flex items-center gap-1">
              <span className="truncate text-xs font-mono">{row.overpass_filter}</span>
              <CopyButton value={row.overpass_filter} label="Copy Overpass filter" />
            </div>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      label: "",
      render: (_value, row) => (
        <div className="flex items-center justify-end gap-1">
          <Button type="button" variant="ghost" size="sm" disabled={isToggling} onClick={() => toggleActive(row)}>
            {row.is_active ? "Deactivate" : "Activate"}
          </Button>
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
        {deleteError && <Alert variant="error" message={deleteError} onDismiss={() => setDeleteError(null)} className="mb-4" />}
        {toggleError && <Alert variant="error" message={toggleError} onDismiss={() => setToggleError(null)} className="mb-4" />}

        <div aria-busy={isLoading} aria-live="polite">
          {isLoading ? (
            <p className="py-12 text-center text-sm text-subtle-foreground">Loading categories...</p>
          ) : (
            <Table
              columns={columns}
              data={categories}
              getRowKey={(row) => row.id}
              emptyMessage="No POI categories found"
            />
          )}
        </div>
      </Card>

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New POI Category">
        {drawer?.mode === "create" && (
          <PoiCategoryForm
            category={null}
            onSaved={(created) => {
              closeDrawer();
              addCategory(created);
            }}
          />
        )}
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit POI Category">
        {drawer?.mode === "edit" && (
          <PoiCategoryForm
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
        title="Delete POI category"
        message={`Delete "${pendingDelete?.label}"? Any POIs already ingested under this category will keep their category id, but new ingests will no longer be possible. This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

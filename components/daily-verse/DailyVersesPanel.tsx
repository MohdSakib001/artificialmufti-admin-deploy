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
import DailyVerseForm from "@/components/daily-verse/DailyVerseForm";
import { useDailyVerses } from "@/hooks/daily-verse/useDailyVerses";
import { useDeleteDailyVerse } from "@/hooks/daily-verse/useDeleteDailyVerse";
import { DailyVerse } from "@/services/daily-verse/daily-verse.types";

type DrawerState = { mode: "create" } | { mode: "edit"; verse: DailyVerse } | null;

const reference = (verse: DailyVerse) =>
  verse.verse_end > verse.verse_number
    ? `${verse.surah_number}:${verse.verse_number}-${verse.verse_end}`
    : `${verse.surah_number}:${verse.verse_number}`;

export default function DailyVersesPanel() {
  const { verses, isLoading, error, addVerse, replaceVerse, removeVerse } = useDailyVerses();
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<DailyVerse | null>(null);
  const { isDeleting, deleteVerse } = useDeleteDailyVerse();

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteVerse(pendingDelete.id);
    if (response.success) {
      removeVerse(pendingDelete.id);
    } else {
      // The API refuses to delete a verse that has already been shown, and says
      // so — surface that message rather than a generic failure.
      setDeleteError(response.error ?? "Failed to delete verse");
    }
    setPendingDelete(null);
  };

  const columns: Column<DailyVerse>[] = [
    { key: "sort_order", label: "Order" },
    {
      key: "surah_name",
      label: "Verse",
      render: (_value, row) => (
        <div>
          <p className="font-medium text-foreground">{row.surah_name}</p>
          <p className="text-xs font-mono text-subtle-foreground">{reference(row)}</p>
        </div>
      ),
    },
    {
      key: "translation",
      label: "Translation",
      render: (_value, row) => <p className="max-w-md truncate text-sm text-subtle-foreground">{row.translation}</p>,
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
          <IconButton label="Edit verse" onClick={() => setDrawer({ mode: "edit", verse: row })}>
            <PencilIcon />
          </IconButton>
          <IconButton label="Delete verse" variant="danger" onClick={() => setPendingDelete(row)}>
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
          <h2 className="text-base font-semibold text-foreground">Verse pool</h2>
          <p className="text-xs text-subtle-foreground">
            One verse is promoted each day and pushed to every device. The rotation always picks whichever active verse
            has gone longest without being shown.
          </p>
        </div>
        <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
          + New Verse
        </Button>
      </div>

      <Card>
        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}
        {deleteError && (
          <Alert variant="error" message={deleteError} onDismiss={() => setDeleteError(null)} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          {isLoading ? (
            <p className="py-12 text-center text-sm text-subtle-foreground">Loading verses...</p>
          ) : (
            <Table columns={columns} data={verses} getRowKey={(row) => row.id} emptyMessage="No verses in the pool" />
          )}
        </div>
      </Card>

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Daily Verse">
        {drawer?.mode === "create" && (
          <DailyVerseForm
            verse={null}
            onSaved={(created) => {
              closeDrawer();
              addVerse(created);
            }}
          />
        )}
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Daily Verse">
        {drawer?.mode === "edit" && (
          <DailyVerseForm
            verse={drawer.verse}
            onSaved={(updated) => {
              closeDrawer();
              replaceVerse(updated);
            }}
          />
        )}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete daily verse"
        message={`Delete "${pendingDelete ? reference(pendingDelete) : ""}"? This only works if the verse has never been shown — once it is part of the schedule history it can only be retired by unticking Active, which keeps the record intact while removing it from the rotation.`}
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

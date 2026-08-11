"use client";

import { useState } from "react";
import Image from "next/image";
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
import ImageLightbox from "@/components/ui/ImageLightbox";
import { PencilIcon, TrashIcon } from "@/components/ui/icons";
import PodcastForm from "@/components/podcasts/PodcastForm";
import PodcastIndexImportDrawer from "@/components/podcasts/PodcastIndexImportDrawer";
import { usePodcasts } from "@/hooks/podcasts/usePodcasts";
import { useDeletePodcast } from "@/hooks/podcasts/useDeletePodcast";
import { useBulkDeletePodcasts } from "@/hooks/podcasts/useBulkDeletePodcasts";
import { Podcast } from "@/services/podcasts/podcast.types";
import { formatDateTime } from "@/utils/format/date";
import { formatDuration } from "@/utils/format/duration";

type DrawerState = { mode: "create" } | { mode: "edit"; podcast: Podcast } | null;

export default function PodcastsPage() {
  const {
    podcasts,
    total,
    totalPages,
    page,
    setPage,
    pageSize,
    search,
    setSearch,
    category,
    setCategory,
    isSearchPending,
    isLoading,
    error,
    reload,
  } = usePodcasts();

  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Podcast | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [importDrawerOpen, setImportDrawerOpen] = useState(false);
  const { isDeleting, deletePodcast } = useDeletePodcast();
  const { isDeleting: isBulkDeleting, bulkDeletePodcasts } = useBulkDeletePodcasts();

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deletePodcast(pendingDelete.id);
    setPendingDelete(null);
    if (response.success) {
      reload();
    } else {
      setDeleteError(response.error ?? "Failed to delete podcast");
    }
  };

  const toggleSelected = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const confirmBulkDelete = async () => {
    setDeleteError(null);
    const response = await bulkDeletePodcasts(Array.from(selectedIds));
    setBulkDeleteOpen(false);
    if (response.success) {
      setSelectedIds(new Set());
      reload();
    } else {
      setDeleteError(response.error ?? "Failed to delete selected podcasts");
    }
  };

  const COLUMNS: Column<Podcast>[] = [
    {
      key: "__select",
      label: (
        <input
          type="checkbox"
          aria-label="Select all podcasts on this page"
          checked={podcasts.length > 0 && selectedIds.size === podcasts.length}
          onChange={(e) => setSelectedIds(e.target.checked ? new Set(podcasts.map((p) => p.id)) : new Set())}
          className="w-3.5 h-3.5 accent-accent"
        />
      ),
      render: (_value, row) => (
        <div onClick={(e) => e.stopPropagation()}>
          <input
            type="checkbox"
            aria-label={`Select ${row.title}`}
            checked={selectedIds.has(row.id)}
            onChange={(e) => toggleSelected(row.id, e.target.checked)}
            className="w-3.5 h-3.5 accent-accent"
          />
        </div>
      ),
    },
    {
      key: "image",
      label: "Image",
      render: (value) =>
        value ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPreviewImage(String(value));
            }}
            className="block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Image
              src={String(value)}
              alt=""
              width={40}
              height={40}
              unoptimized
              className="h-10 w-10 rounded object-cover border border-border hover:opacity-80 transition-opacity"
            />
          </button>
        ) : (
          <div className="h-10 w-10 rounded bg-muted flex items-center justify-center text-xs text-muted-foreground">
            —
          </div>
        ),
    },
    {
      key: "title",
      label: "Title",
      render: (value) => <span className="font-medium text-foreground">{String(value)}</span>,
    },
    { key: "narrator", label: "Narrator" },
    { key: "category", label: "Category", render: (value) => <Badge variant="neutral">{String(value)}</Badge> },
    { key: "duration", label: "Duration", render: (value) => formatDuration(value as number) },
    { key: "listens", label: "Listens", render: (value) => (value as number).toLocaleString() },
    { key: "published_at", label: "Published", render: (value) => formatDateTime(value as string) },
    {
      key: "archive",
      label: "Archived",
      render: (value) => (value ? <Badge variant="warning">Archived</Badge> : <span>—</span>),
    },
    {
      key: "id",
      label: "Actions",
      render: (_value, row) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <IconButton label="Edit podcast" onClick={() => setDrawer({ mode: "edit", podcast: row })}>
            <PencilIcon />
          </IconButton>
          <IconButton
            label="Delete podcast"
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
        <h1 className="text-xl font-semibold text-foreground">Podcasts</h1>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={() => setImportDrawerOpen(true)}>
            Import from PodcastIndex
          </Button>
          <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
            + New Podcast
          </Button>
        </div>
      </div>

      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 max-w-sm">
            <label htmlFor="podcast-search" className="sr-only">
              Search podcasts by title, narrator, or description
            </label>
            <Input
              id="podcast-search"
              type="search"
              placeholder="Search by title, narrator, description…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-48">
            <label htmlFor="podcast-category" className="sr-only">
              Filter by category
            </label>
            <Input
              id="podcast-category"
              placeholder="Filter by category…"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>
          {isSearchPending && <Spinner label="Searching" />}
        </div>

        {selectedIds.size > 0 && (
          <div className="flex items-center justify-between gap-3 mb-4 rounded-lg border border-border-strong bg-surface px-4 py-2.5">
            <span className="text-sm text-foreground">{selectedIds.size} selected</span>
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())}>
                Clear
              </Button>
              <Button type="button" variant="danger" size="sm" onClick={() => setBulkDeleteOpen(true)}>
                Delete selected
              </Button>
            </div>
          </div>
        )}

        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}
        {deleteError && (
          <Alert variant="error" message={deleteError} onDismiss={() => setDeleteError(null)} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<Podcast>
            columns={COLUMNS}
            data={podcasts}
            getRowKey={(row) => row.id}
            onRowClick={(row) => setDrawer({ mode: "edit", podcast: row })}
            emptyMessage={isLoading ? "Loading podcasts…" : "No podcasts found"}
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

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Podcast">
        <PodcastForm
          podcast={null}
          onSaved={() => {
            closeDrawer();
            reload();
          }}
        />
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Podcast">
        {drawer?.mode === "edit" && (
          <PodcastForm
            podcast={drawer.podcast}
            onSaved={() => {
              closeDrawer();
              reload();
            }}
          />
        )}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete podcast"
        message={`Delete "${pendingDelete?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        title="Delete selected podcasts"
        message={`Delete ${selectedIds.size} selected podcast${selectedIds.size === 1 ? "" : "s"}? This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isBulkDeleting}
        onConfirm={confirmBulkDelete}
        onCancel={() => setBulkDeleteOpen(false)}
      />

      <ImageLightbox src={previewImage} onClose={() => setPreviewImage(null)} />

      <PodcastIndexImportDrawer
        open={importDrawerOpen}
        onClose={() => setImportDrawerOpen(false)}
        onImported={reload}
      />
    </div>
  );
}

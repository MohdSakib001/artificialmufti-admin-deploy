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
import PodcastForm from "@/components/podcasts/PodcastForm";
import { usePodcasts } from "@/hooks/podcasts/usePodcasts";
import { useDeletePodcast } from "@/hooks/podcasts/useDeletePodcast";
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
  const { isDeleting, deletePodcast } = useDeletePodcast();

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

  const COLUMNS: Column<Podcast>[] = [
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
        <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
          + New Podcast
        </Button>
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
    </div>
  );
}

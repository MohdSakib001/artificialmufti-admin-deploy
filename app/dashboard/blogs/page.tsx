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
import BlogForm from "@/components/blogs/BlogForm";
import { useBlogs } from "@/hooks/blogs/useBlogs";
import { useBlogDetail } from "@/hooks/blogs/useBlogDetail";
import { useDeleteBlog } from "@/hooks/blogs/useDeleteBlog";
import { useBlogPublish } from "@/hooks/blogs/useBlogPublish";
import { BlogListItem } from "@/services/blogs/blog.types";
import { formatDateTime } from "@/utils/format/date";

type DrawerState = { mode: "create" } | { mode: "edit"; slug: string } | null;

export default function BlogsPage() {
  const {
    blogs,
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
  } = useBlogs();

  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<BlogListItem | null>(null);
  const { isDeleting, deleteBlog } = useDeleteBlog();
  const { isToggling, setPublished } = useBlogPublish();

  const editSlug = drawer?.mode === "edit" ? drawer.slug : null;
  const { detail: editDetail, isLoading: isEditLoading, error: editError } = useBlogDetail(editSlug);

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteBlog(pendingDelete.slug);
    setPendingDelete(null);
    if (response.success) {
      reload();
    } else {
      setDeleteError(response.error ?? "Failed to delete blog");
    }
  };

  const togglePublish = async (blog: BlogListItem) => {
    setPublishError(null);
    const response = await setPublished(blog.slug, blog.status !== "published");
    if (response.success) {
      reload();
    } else {
      setPublishError(response.error ?? "Failed to update publish status");
    }
  };

  const COLUMNS: Column<BlogListItem>[] = [
    {
      key: "title",
      label: "Title",
      render: (value) => <span className="font-medium text-foreground">{String(value)}</span>,
    },
    { key: "category", label: "Category", render: (value) => <Badge variant="neutral">{String(value)}</Badge> },
    {
      key: "status",
      label: "Status",
      render: (value) => (
        <Badge variant={value === "published" ? "success" : "warning"}>{String(value)}</Badge>
      ),
    },
    {
      key: "featured",
      label: "Featured",
      render: (value) => (value ? <Badge variant="info">Featured</Badge> : <span>—</span>),
    },
    { key: "word_count", label: "Words", render: (value) => (value as number).toLocaleString() },
    { key: "published_at", label: "Published", render: (value) => formatDateTime(value as string) },
    {
      key: "slug",
      label: "Actions",
      render: (_value, row) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => togglePublish(row)}
            disabled={isToggling}
          >
            {row.status === "published" ? "Unpublish" : "Publish"}
          </Button>
          <IconButton label="Edit blog" onClick={() => setDrawer({ mode: "edit", slug: row.slug })}>
            <PencilIcon />
          </IconButton>
          <IconButton
            label="Delete blog"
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
        <h1 className="text-xl font-semibold text-foreground">Blogs</h1>
        <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
          + New Blog
        </Button>
      </div>

      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 max-w-sm">
            <label htmlFor="blog-search" className="sr-only">
              Search blogs by title
            </label>
            <Input
              id="blog-search"
              type="search"
              placeholder="Search by title…"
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
        {publishError && (
          <Alert variant="error" message={publishError} onDismiss={() => setPublishError(null)} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<BlogListItem>
            columns={COLUMNS}
            data={blogs}
            getRowKey={(row) => row.slug}
            onRowClick={(row) => setDrawer({ mode: "edit", slug: row.slug })}
            emptyMessage={isLoading ? "Loading blogs…" : "No blogs found"}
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

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Blog">
        <BlogForm
          blog={null}
          onSaved={() => {
            closeDrawer();
            reload();
          }}
        />
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Blog">
        {isEditLoading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner label="Loading blog" />
          </div>
        ) : editError ? (
          <Alert variant="error" message={editError} onDismiss={closeDrawer} />
        ) : editDetail ? (
          <BlogForm
            blog={editDetail}
            onSaved={() => {
              closeDrawer();
              reload();
            }}
          />
        ) : null}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete blog"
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

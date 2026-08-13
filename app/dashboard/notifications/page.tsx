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
import { PencilIcon, TrashIcon, PaperAirplaneIcon } from "@/components/ui/icons";
import Tabs from "@/components/ui/Tabs";
import TemplateForm from "@/components/notifications/TemplateForm";
import ScheduledRemindersPanel from "@/components/notifications/ScheduledRemindersPanel";
import SendNotificationForm from "@/components/notifications/SendNotificationForm";
import { useNotificationTemplates } from "@/hooks/notifications/useNotificationTemplates";
import { useNotificationTemplateDetail } from "@/hooks/notifications/useNotificationTemplateDetail";
import { useDeleteNotificationTemplate } from "@/hooks/notifications/useDeleteNotificationTemplate";
import { NotificationTemplate } from "@/services/notifications/notification.types";
import { formatDateTime } from "@/utils/format/date";

type NotificationsTab = "templates" | "scheduled";

type DrawerState =
  | { mode: "create" }
  | { mode: "edit"; id: string }
  | { mode: "send"; template: NotificationTemplate | null }
  | null;

export default function NotificationsPage() {
  const {
    templates,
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
  } = useNotificationTemplates();

  const [tab, setTab] = useState<NotificationsTab>("templates");
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<NotificationTemplate | null>(null);
  const { isDeleting, deleteTemplate } = useDeleteNotificationTemplate();

  const editId = drawer?.mode === "edit" ? drawer.id : null;
  const { detail: editDetail, isLoading: isEditLoading, error: editError } = useNotificationTemplateDetail(editId);

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteTemplate(pendingDelete.id);
    setPendingDelete(null);
    if (response.success) {
      reload();
    } else {
      setDeleteError(response.error ?? "Failed to delete notification");
    }
  };

  const COLUMNS: Column<NotificationTemplate>[] = [
    {
      key: "title",
      label: "Title",
      render: (_value, row) => <span className="font-medium text-foreground">{row.title.en}</span>,
    },
    {
      key: "body",
      label: "Body",
      render: (_value, row) => <span className="block max-w-xs truncate">{row.body.en}</span>,
    },
    {
      key: "languages",
      label: "Languages",
      render: (_value, row) => (
        <span className="font-mono text-xs uppercase text-subtle-foreground">
          {Object.keys(row.title).join(" ")}
        </span>
      ),
    },
    { key: "updated_at", label: "Updated", render: (value) => formatDateTime(value as string) },
    {
      key: "id",
      label: "Actions",
      render: (_value, row) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <IconButton label="Send notification" onClick={() => setDrawer({ mode: "send", template: row })}>
            <PaperAirplaneIcon />
          </IconButton>
          <IconButton label="Edit notification" onClick={() => setDrawer({ mode: "edit", id: row.id })}>
            <PencilIcon />
          </IconButton>
          <IconButton
            label="Delete notification"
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
        <h1 className="text-xl font-semibold text-foreground">Notifications</h1>
        {tab === "templates" && (
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" onClick={() => setDrawer({ mode: "send", template: null })}>
              Quick Send
            </Button>
            <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
              + New Notification
            </Button>
          </div>
        )}
      </div>

      <Tabs
        items={[
          { label: "Templates", value: "templates" as const },
          { label: "Scheduled", value: "scheduled" as const },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "scheduled" && <ScheduledRemindersPanel />}

      {tab === "templates" && (
      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 max-w-sm">
            <label htmlFor="notification-search" className="sr-only">
              Search notifications by title or body
            </label>
            <Input
              id="notification-search"
              type="search"
              placeholder="Search by title or body…"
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
          <Table<NotificationTemplate>
            columns={COLUMNS}
            data={templates}
            getRowKey={(row) => row.id}
            onRowClick={(row) => setDrawer({ mode: "edit", id: row.id })}
            emptyMessage={isLoading ? "Loading notifications…" : "No notifications found"}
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
      )}

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Notification">
        <TemplateForm
          key="new"
          template={null}
          onSaved={() => {
            closeDrawer();
            reload();
          }}
        />
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Notification">
        {isEditLoading ? (
          <div className="flex items-center justify-center py-16">
            <Spinner label="Loading notification" />
          </div>
        ) : editError ? (
          <Alert variant="error" message={editError} onDismiss={closeDrawer} />
        ) : editDetail ? (
          <TemplateForm
            key={editDetail.id}
            template={editDetail}
            onSaved={() => {
              closeDrawer();
              reload();
            }}
          />
        ) : null}
      </Drawer>

      <Drawer
        open={drawer?.mode === "send"}
        onClose={closeDrawer}
        title={drawer?.mode === "send" && drawer.template ? "Send Notification" : "Quick Send"}
      >
        {drawer?.mode === "send" && <SendNotificationForm template={drawer.template} />}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete notification"
        message={`Delete "${pendingDelete?.title.en}"? This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

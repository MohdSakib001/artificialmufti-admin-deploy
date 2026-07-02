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
import RadioGroup from "@/components/ui/RadioGroup";
import { PencilIcon, TrashIcon } from "@/components/ui/icons";
import ConversationForm from "@/components/chat/ConversationForm";
import MessagesPanel from "@/components/chat/MessagesPanel";
import { useConversations } from "@/hooks/chat/useConversations";
import { useDeleteConversation } from "@/hooks/chat/useDeleteConversation";
import { Conversation } from "@/services/chat/conversation.types";
import { formatDateTime } from "@/utils/format/date";

const PINNED_FILTER_OPTIONS = [
  { label: "All", value: "all" as const },
  { label: "Pinned", value: "pinned" as const },
  { label: "Unpinned", value: "unpinned" as const },
];

type DrawerState = { mode: "create" } | { mode: "edit"; conversation: Conversation } | null;

export default function ConversationsPage() {
  const {
    conversations,
    total,
    totalPages,
    page,
    setPage,
    pageSize,
    search,
    setSearch,
    userId,
    setUserId,
    pinnedFilter,
    setPinnedFilter,
    isSearchPending,
    isLoading,
    error,
    reload,
  } = useConversations();

  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Conversation | null>(null);
  const { isDeleting, deleteConversation } = useDeleteConversation();

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteConversation(pendingDelete.id);
    setPendingDelete(null);
    if (response.success) {
      reload();
    } else {
      setDeleteError(response.error ?? "Failed to delete conversation");
    }
  };

  const COLUMNS: Column<Conversation>[] = [
    {
      key: "title",
      label: "Title",
      render: (value) => <span className="font-medium text-foreground">{String(value)}</span>,
    },
    { key: "user_id", label: "User ID", render: (value) => <span className="text-xs">{String(value)}</span> },
    {
      key: "pinned",
      label: "Pinned",
      render: (value) => (value ? <Badge variant="info">Pinned</Badge> : <Badge variant="neutral">—</Badge>),
    },
    { key: "created_at", label: "Created", render: (value) => formatDateTime(value as string) },
    {
      key: "id",
      label: "Actions",
      render: (_value, row) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <IconButton label="Edit conversation" onClick={() => setDrawer({ mode: "edit", conversation: row })}>
            <PencilIcon />
          </IconButton>
          <IconButton
            label="Delete conversation"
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
        <h1 className="text-xl font-semibold text-foreground">Conversations</h1>
        <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
          + New Conversation
        </Button>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="flex-1 min-w-[200px] max-w-sm">
            <label htmlFor="conversation-search" className="sr-only">
              Search conversations by title
            </label>
            <Input
              id="conversation-search"
              type="search"
              placeholder="Search by title…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-64">
            <label htmlFor="conversation-user-id" className="sr-only">
              Filter by user ID
            </label>
            <Input
              id="conversation-user-id"
              placeholder="Filter by user ID…"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </div>
          <RadioGroup
            name="pinned-filter"
            options={PINNED_FILTER_OPTIONS}
            value={pinnedFilter}
            onChange={setPinnedFilter}
          />
          {isSearchPending && <Spinner label="Searching" />}
        </div>

        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}
        {deleteError && (
          <Alert variant="error" message={deleteError} onDismiss={() => setDeleteError(null)} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<Conversation>
            columns={COLUMNS}
            data={conversations}
            getRowKey={(row) => row.id}
            onRowClick={(row) => setDrawer({ mode: "edit", conversation: row })}
            emptyMessage={isLoading ? "Loading conversations…" : "No conversations found"}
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

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Conversation">
        <ConversationForm
          conversation={null}
          onSaved={() => {
            closeDrawer();
            reload();
          }}
        />
      </Drawer>

      <Drawer
        open={drawer?.mode === "edit"}
        onClose={closeDrawer}
        title={drawer?.mode === "edit" ? drawer.conversation.title : "Edit Conversation"}
      >
        {drawer?.mode === "edit" && (
          <div className="flex flex-col gap-6">
            <ConversationForm
              conversation={drawer.conversation}
              onSaved={(updated) => {
                setDrawer({ mode: "edit", conversation: updated });
                reload();
              }}
            />

            <div className="border-t border-border pt-5">
              <h3 className="text-sm font-semibold text-foreground mb-3">Messages</h3>
              <MessagesPanel conversationId={drawer.conversation.id} />
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete conversation"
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

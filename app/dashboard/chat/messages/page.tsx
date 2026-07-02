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
import MessageForm from "@/components/chat/MessageForm";
import { useMessages } from "@/hooks/chat/useMessages";
import { useDeleteMessage } from "@/hooks/chat/useDeleteMessage";
import { Message } from "@/services/chat/message.types";
import { formatDateTime } from "@/utils/format/date";

const ROLE_FILTER_OPTIONS = [
  { label: "All", value: "all" as const },
  { label: "User", value: "user" as const },
  { label: "Assistant", value: "assistant" as const },
];

type DrawerState = { mode: "create" } | { mode: "edit"; message: Message } | null;

export default function MessagesPage() {
  const {
    messages,
    total,
    totalPages,
    page,
    setPage,
    pageSize,
    search,
    setSearch,
    conversationId,
    setConversationId,
    userId,
    setUserId,
    roleFilter,
    setRoleFilter,
    isSearchPending,
    isLoading,
    error,
    reload,
  } = useMessages();

  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Message | null>(null);
  const { isDeleting, deleteMessage } = useDeleteMessage();

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteMessage(pendingDelete.id);
    setPendingDelete(null);
    if (response.success) {
      reload();
    } else {
      setDeleteError(response.error ?? "Failed to delete message");
    }
  };

  const COLUMNS: Column<Message>[] = [
    {
      key: "role",
      label: "Role",
      render: (value) => <Badge variant={value === "assistant" ? "info" : "neutral"}>{String(value)}</Badge>,
    },
    {
      key: "content",
      label: "Content",
      render: (value) => <span className="line-clamp-2 max-w-md">{String(value)}</span>,
    },
    {
      key: "conversation_id",
      label: "Conversation ID",
      render: (value) => <span className="text-xs">{String(value)}</span>,
    },
    { key: "token_usage", label: "Tokens", render: (value) => (value as number).toLocaleString() },
    { key: "created_at", label: "Created", render: (value) => formatDateTime(value as string) },
    {
      key: "id",
      label: "Actions",
      render: (_value, row) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <IconButton label="Edit message" onClick={() => setDrawer({ mode: "edit", message: row })}>
            <PencilIcon />
          </IconButton>
          <IconButton
            label="Delete message"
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
        <h1 className="text-xl font-semibold text-foreground">Messages</h1>
        <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
          + New Message
        </Button>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="flex-1 min-w-[200px] max-w-sm">
            <label htmlFor="message-search" className="sr-only">
              Search messages by content
            </label>
            <Input
              id="message-search"
              type="search"
              placeholder="Search by content…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-64">
            <label htmlFor="message-conversation-id" className="sr-only">
              Filter by conversation ID
            </label>
            <Input
              id="message-conversation-id"
              placeholder="Filter by conversation ID…"
              value={conversationId}
              onChange={(e) => setConversationId(e.target.value)}
            />
          </div>
          <div className="w-64">
            <label htmlFor="message-user-id" className="sr-only">
              Filter by user ID
            </label>
            <Input
              id="message-user-id"
              placeholder="Filter by user ID…"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </div>
          <RadioGroup name="role-filter" options={ROLE_FILTER_OPTIONS} value={roleFilter} onChange={setRoleFilter} />
          {isSearchPending && <Spinner label="Searching" />}
        </div>

        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}
        {deleteError && (
          <Alert variant="error" message={deleteError} onDismiss={() => setDeleteError(null)} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<Message>
            columns={COLUMNS}
            data={messages}
            getRowKey={(row) => row.id}
            onRowClick={(row) => setDrawer({ mode: "edit", message: row })}
            emptyMessage={isLoading ? "Loading messages…" : "No messages found"}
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

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Message">
        <MessageForm
          message={null}
          onSaved={() => {
            closeDrawer();
            reload();
          }}
        />
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Message">
        {drawer?.mode === "edit" && (
          <MessageForm
            message={drawer.message}
            onSaved={() => {
              closeDrawer();
              reload();
            }}
          />
        )}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete message"
        message="Delete this message? This cannot be undone."
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

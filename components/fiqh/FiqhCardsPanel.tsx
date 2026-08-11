"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import Badge from "@/components/ui/Badge";
import Table, { Column } from "@/components/ui/Table";
import Drawer from "@/components/ui/Drawer";
import Alert from "@/components/ui/Alert";
import Spinner from "@/components/ui/Spinner";
import Pagination from "@/components/ui/Pagination";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { PencilIcon, TrashIcon } from "@/components/ui/icons";
import FiqhCardForm from "@/components/fiqh/FiqhCardForm";
import { useFiqhCards } from "@/hooks/fiqh/useFiqhCards";
import { useFiqhCategories } from "@/hooks/fiqh/useFiqhCategories";
import { useFiqhRulings } from "@/hooks/fiqh/useFiqhRulings";
import { useDeleteFiqhCard } from "@/hooks/fiqh/useDeleteFiqhCard";
import { FiqhCard } from "@/services/fiqh/fiqh.types";

type DrawerState = { mode: "create" } | { mode: "edit"; card: FiqhCard } | null;

const SELECT_CLASS = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground";

export default function FiqhCardsPanel() {
  const {
    cards,
    total,
    totalPages,
    page,
    setPage,
    pageSize,
    search,
    setSearch,
    categoryId,
    setCategoryId,
    rulingId,
    setRulingId,
    isSearchPending,
    isLoading,
    error,
    addCard,
    replaceCard,
    removeCard,
  } = useFiqhCards();

  // Only used to label rows and populate the filters; a failure here must not
  // block the cards table, so their error states are deliberately ignored.
  const { categories } = useFiqhCategories();
  const { rulings } = useFiqhRulings();

  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<FiqhCard | null>(null);
  const { isDeleting, deleteCard } = useDeleteFiqhCard();

  const closeDrawer = () => setDrawer(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteCard(pendingDelete.id);
    if (response.success) {
      removeCard(pendingDelete.id);
    } else {
      // The API refuses to delete a card people have liked or saved, and says why.
      setDeleteError(response.error ?? "Failed to delete card");
    }
    setPendingDelete(null);
  };

  const columns: Column<FiqhCard>[] = [
    {
      key: "question",
      label: "Card",
      render: (_value, row) => (
        <div className="max-w-md">
          <p className="font-medium text-foreground">{row.question}</p>
          <p className="truncate text-xs text-subtle-foreground">{row.answer}</p>
        </div>
      ),
    },
    {
      key: "category_id",
      label: "Category",
      render: (value, row) => (
        <span className="text-sm text-foreground">{row.category?.label ?? String(value)}</span>
      ),
    },
    {
      key: "ruling_id",
      label: "Ruling",
      render: (value, row) => (
        <span className="text-sm text-foreground">{row.ruling?.label ?? String(value)}</span>
      ),
    },
    {
      key: "like_count",
      label: "Likes",
      render: (value) => <span className="font-mono text-sm">{Number(value).toLocaleString()}</span>,
    },
    {
      key: "notified_at",
      label: "Announced",
      render: (value) =>
        value ? <Badge variant="success">Sent</Badge> : <Badge variant="neutral">Not sent</Badge>,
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
          <IconButton label="Edit card" onClick={() => setDrawer({ mode: "edit", card: row })}>
            <PencilIcon />
          </IconButton>
          <IconButton label="Delete card" variant="danger" onClick={() => setPendingDelete(row)}>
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
          <h2 className="text-base font-semibold text-foreground">Cards</h2>
          <p className="text-xs text-subtle-foreground">
            Creating a card announces it to every device by default. That happens once — editing a card never
            re-notifies.
          </p>
        </div>
        <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
          + New Card
        </Button>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1">
            <Input
              label="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Question, answer or tag…"
            />
          </div>

          <div className="min-w-[160px]">
            <label htmlFor="card-category-filter" className="mb-1.5 block text-sm font-medium text-foreground">
              Category
            </label>
            <select
              id="card-category-filter"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[160px]">
            <label htmlFor="card-ruling-filter" className="mb-1.5 block text-sm font-medium text-foreground">
              Ruling
            </label>
            <select
              id="card-ruling-filter"
              value={rulingId}
              onChange={(e) => setRulingId(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="">All rulings</option>
              {rulings.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {isSearchPending && <Spinner label="Searching" />}
        </div>

        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}
        {deleteError && (
          <Alert variant="error" message={deleteError} onDismiss={() => setDeleteError(null)} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<FiqhCard>
            columns={columns}
            data={cards}
            getRowKey={(row) => row.id}
            emptyMessage={isLoading ? "Loading cards…" : "No cards found"}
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

      <Drawer open={drawer?.mode === "create"} onClose={closeDrawer} title="New Fiqh Card">
        {drawer?.mode === "create" && (
          <FiqhCardForm
            card={null}
            categories={categories}
            rulings={rulings}
            onSaved={(created) => {
              closeDrawer();
              addCard(created);
            }}
          />
        )}
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Fiqh Card">
        {drawer?.mode === "edit" && (
          <FiqhCardForm
            card={drawer.card}
            categories={categories}
            rulings={rulings}
            onSaved={(updated) => {
              closeDrawer();
              replaceCard(updated);
            }}
          />
        )}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete fiqh card"
        message={`Delete "${pendingDelete?.question}"? This only works if nobody has liked or saved it — otherwise deactivate it instead, which hides it from the app while leaving people's saves intact.`}
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

"use client";

import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Table, { type Column } from "@/components/ui/Table";
import Pagination from "@/components/ui/Pagination";
import Spinner from "@/components/ui/Spinner";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import { useZakaatAssets } from "@/hooks/zakaat/useZakaatAssets";
import { useZakaatCategories } from "@/hooks/zakaat/useZakaatCategories";
import { ZakaatAsset } from "@/services/zakaat/zakaat.types";
import { formatDateTime } from "@/utils/format/date";

export default function ZakaatAssetsPanel() {
  const {
    assets,
    total,
    totalPages,
    page,
    setPage,
    pageSize,
    search,
    setSearch,
    userId,
    setUserId,
    categoryId,
    setCategoryId,
    isSearchPending,
    isLoading,
    error,
  } = useZakaatAssets();

  // Only used to label rows and populate the filter; a failure here must not
  // block the assets table, so its error state is deliberately ignored.
  const { categories } = useZakaatCategories();
  const categoriesById = new Map(categories.map((c) => [c.id, c]));

  const COLUMNS: Column<ZakaatAsset>[] = [
    {
      key: "name",
      label: "Asset",
      render: (value) => <span className="font-medium text-foreground">{String(value)}</span>,
    },
    {
      key: "user_id",
      label: "User",
      render: (value) => (
        <span className="font-mono text-xs" title={String(value)}>
          {String(value).slice(0, 8)}…
        </span>
      ),
    },
    {
      key: "category_id",
      label: "Category",
      render: (value, row) => {
        const category = categoriesById.get(row.category_id);
        return (
          <div>
            <p className="text-sm text-foreground">{category?.label ?? String(value)}</p>
            {category && !category.zakaatable && (
              <Badge variant="neutral">Liability</Badge>
            )}
          </div>
        );
      },
    },
    {
      key: "value",
      label: "Value",
      // The user's currency is a device-local preference and is not stored with
      // the row, so the raw amount is shown unformatted rather than guessing.
      render: (value) => <span className="font-mono text-sm">{Number(value).toLocaleString()}</span>,
    },
    { key: "created_at", label: "Created", render: (value) => formatDateTime(value as string) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-foreground">Assets</h2>
        <p className="mt-1 text-xs text-subtle-foreground">
          Read-only. These are users&apos; declared finances — editing them here would change someone&apos;s zakaat
          obligation without their knowledge.
        </p>
      </div>

      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 max-w-sm">
            <label htmlFor="asset-search" className="sr-only">
              Search assets by name
            </label>
            <Input
              id="asset-search"
              type="search"
              placeholder="Search by name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-64">
            <label htmlFor="asset-user-filter" className="sr-only">
              Filter by user ID
            </label>
            <Input
              id="asset-user-filter"
              placeholder="Filter by user ID…"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </div>
          <div className="w-48">
            <label htmlFor="asset-category-filter" className="sr-only">
              Filter by category
            </label>
            <select
              id="asset-category-filter"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
          {isSearchPending && <Spinner label="Searching" />}
        </div>

        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<ZakaatAsset>
            columns={COLUMNS}
            data={assets}
            getRowKey={(row) => row.id}
            emptyMessage={isLoading ? "Loading assets…" : "No assets found"}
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
    </div>
  );
}

import { useCallback } from "react";

export interface Column<T = Record<string, unknown>> {
  key: string;
  label: React.ReactNode;
  render?: (value: unknown, row: T) => React.ReactNode;
}

interface TableProps<T extends object> {
  columns: Column<T>[];
  data: T[];
  className?: string;
  getRowKey?: (row: T, index: number) => string | number;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
}

function findRowElement(target: EventTarget | null): HTMLElement | null {
  return target instanceof HTMLElement ? target.closest<HTMLElement>("tr[data-row-index]") : null;
}

export default function Table<T extends object>({
  columns,
  data,
  className = "",
  getRowKey,
  onRowClick,
  emptyMessage = "No records found",
}: TableProps<T>) {
  // Delegate click/keydown handling to the tbody instead of allocating two
  // closures per row on every render — the handler count stays O(1) as the
  // table grows instead of O(rows).
  const handleBodyClick = useCallback(
    (event: React.MouseEvent<HTMLTableSectionElement>) => {
      const rowEl = findRowElement(event.target);
      if (!rowEl) return;

      const row = data[Number(rowEl.dataset.rowIndex)];
      if (row !== undefined) onRowClick?.(row);
    },
    [data, onRowClick]
  );

  const handleBodyKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLTableSectionElement>) => {
      if (event.key !== "Enter" && event.key !== " ") return;

      const rowEl = findRowElement(event.target);
      if (!rowEl) return;

      event.preventDefault();
      const row = data[Number(rowEl.dataset.rowIndex)];
      if (row !== undefined) onRowClick?.(row);
    },
    [data, onRowClick]
  );

  const rowClassName = `transition-colors hover:bg-surface-hover ${
    onRowClick ? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring" : ""
  }`;

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="border-b border-border">
            {columns.map((col) => (
              <th key={col.key} scope="col" className="px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody
          className="divide-y divide-border"
          onClick={onRowClick ? handleBodyClick : undefined}
          onKeyDown={onRowClick ? handleBodyKeyDown : undefined}
        >
          {data.map((row, i) => (
            <tr
              key={getRowKey ? getRowKey(row, i) : i}
              className={rowClassName}
              {...(onRowClick ? { "data-row-index": i, role: "button" as const, tabIndex: 0 } : {})}
            >
              {columns.map((col) => {
                const value = (row as Record<string, unknown>)[col.key];
                return (
                  <td key={col.key} className="px-4 py-3 text-muted-foreground">
                    {col.render ? col.render(value, row) : String(value ?? "")}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && (
        <p className="py-12 text-center text-sm text-subtle-foreground">{emptyMessage}</p>
      )}
    </div>
  );
}

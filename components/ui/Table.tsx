export interface Column<T = Record<string, unknown>> {
  key: string;
  label: string;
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

export default function Table<T extends object>({
  columns,
  data,
  className = "",
  getRowKey,
  onRowClick,
  emptyMessage = "No records found",
}: TableProps<T>) {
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
        <tbody className="divide-y divide-border">
          {data.map((row, i) => {
            const rowProps = onRowClick
              ? {
                  role: "button" as const,
                  tabIndex: 0,
                  onClick: () => onRowClick(row),
                  onKeyDown: (e: React.KeyboardEvent<HTMLTableRowElement>) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onRowClick(row);
                    }
                  },
                }
              : {};

            return (
              <tr
                key={getRowKey ? getRowKey(row, i) : i}
                className={`transition-colors hover:bg-surface-hover ${
                  onRowClick ? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring" : ""
                }`}
                {...rowProps}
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
            );
          })}
        </tbody>
      </table>
      {data.length === 0 && (
        <p className="py-12 text-center text-sm text-subtle-foreground">{emptyMessage}</p>
      )}
    </div>
  );
}

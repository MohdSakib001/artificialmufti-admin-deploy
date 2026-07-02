"use client";

import Input from "@/components/ui/Input";
import Spinner from "@/components/ui/Spinner";
import Pagination from "@/components/ui/Pagination";
import Alert from "@/components/ui/Alert";
import { useUsers } from "@/hooks/users/useUsers";

interface UserPickerProps {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  className?: string;
}

export default function UserPicker({ selectedIds, onChange, className = "" }: UserPickerProps) {
  const {
    users,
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
  } = useUsers();

  const selectedSet = new Set(selectedIds);

  const toggle = (id: string) => {
    onChange(selectedSet.has(id) ? selectedIds.filter((existing) => existing !== id) : [...selectedIds, id]);
  };

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <Input
            type="search"
            placeholder="Search by email or user ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search users"
          />
        </div>
        {isSearchPending && <Spinner label="Searching" />}
      </div>

      {error && <Alert variant="error" message={error} onDismiss={() => {}} />}

      <div className="rounded-lg border border-border divide-y divide-border max-h-64 overflow-y-auto">
        {isLoading ? (
          <p className="px-3 py-4 text-sm text-subtle-foreground">Loading users…</p>
        ) : users.length === 0 ? (
          <p className="px-3 py-4 text-sm text-subtle-foreground">No users found</p>
        ) : (
          users.map((user) => {
            const checked = selectedSet.has(user.id);
            return (
              <label
                key={user.id}
                className="flex items-center gap-3 px-3 py-2 text-sm cursor-pointer hover:bg-surface-hover"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(user.id)}
                  className="w-3.5 h-3.5 accent-accent shrink-0"
                />
                <span className="min-w-0 flex-1 truncate text-foreground">{user.email ?? user.id}</span>
              </label>
            );
          })
        )}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        total={total}
        pageSize={pageSize}
        onPageChange={setPage}
        disabled={isLoading}
      />

      <p className="text-xs text-muted-foreground">
        {selectedIds.length} user{selectedIds.length === 1 ? "" : "s"} selected
      </p>
    </div>
  );
}

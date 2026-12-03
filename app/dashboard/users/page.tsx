"use client";

import { Suspense, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Card from "@/components/ui/Card";
import Table, { type Column } from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import Pagination from "@/components/ui/Pagination";
import Drawer from "@/components/ui/Drawer";
import Spinner from "@/components/ui/Spinner";
import Alert from "@/components/ui/Alert";
import UserDetailPanel from "@/components/users/UserDetailPanel";
import { useUsers } from "@/hooks/users/useUsers";
import Tabs from "@/components/ui/Tabs";
import CountryFlag from "@/components/ui/CountryFlag";
import { AdminUserListItem, UserTab } from "@/services/users/user.types";
import { formatDateTime } from "@/utils/format/date";

const TABS: { value: UserTab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "guests", label: "Guests" },
];

const COLUMNS: Column<AdminUserListItem>[] = [
  {
    key: "email",
    label: "User",
    render: (value, row) =>
      row.is_guest ? (
        <span className="inline-flex items-center gap-2">
          <Badge variant="neutral">Guest</Badge>
          <span className="font-mono text-xs text-subtle-foreground">{row.id.slice(0, 8)}</span>
        </span>
      ) : (
        ((value as string) ?? "—")
      ),
  },
  {
    key: "country_code",
    label: "Country",
    render: (value) => <CountryFlag code={value as string | null} />,
  },
  {
    key: "last_seen_at",
    label: "Last seen",
    render: (value, row) => formatDateTime((value as string | null) ?? row.last_sign_in_at, "Never"),
  },
  {
    key: "role",
    label: "Role",
    render: (value) => (
      <Badge variant={String(value).toLowerCase() === "admin" ? "info" : "neutral"}>{String(value)}</Badge>
    ),
  },
  { key: "created_at", label: "Joined", render: (value) => formatDateTime(value as string) },
];

export default function UsersPage() {
  return (
    <Suspense>
      <UsersPageContent />
    </Suspense>
  );
}

function UsersPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const tab: UserTab = TABS.some((t) => t.value === tabParam) ? (tabParam as UserTab) : "all";

  const changeTab = (next: UserTab) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "all") params.delete("tab");
    else params.set("tab", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  };

  const {
    users,
    total,
    counts,
    totalPages,
    page,
    setPage,
    pageSize,
    search,
    setSearch,
    isSearchPending,
    isLoading,
    error,
  } = useUsers(tab);

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserEmail, setSelectedUserEmail] = useState<string | null>(null);

  const openUser = (user: AdminUserListItem) => {
    setSelectedUserId(user.id);
    setSelectedUserEmail(user.email);
  };

  const closeDrawer = () => setSelectedUserId(null);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-foreground">Users</h1>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Tabs
            items={TABS.map((t) => ({ value: t.value, label: counts ? `${t.label} (${counts[t.value]})` : t.label }))}
            value={tab}
            onChange={changeTab}
          />
          <label className="group relative flex items-center">
            <span className="sr-only">Search users by email or ID</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="pointer-events-none absolute left-[13px] h-[15px] w-[15px] text-subtle-foreground transition-colors group-focus-within:text-foreground"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              type="search"
              placeholder="Email or user ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-[280px] max-w-full rounded-full border border-border bg-background py-2 pl-9 pr-4 text-sm text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-subtle-foreground hover:border-border-strong focus:border-foreground focus:ring-[3px] focus:ring-ring/20"
            />
            {isSearchPending && <Spinner label="Searching" className="absolute right-3" />}
          </label>
        </div>

        {error && (
          <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          <Table<AdminUserListItem>
            columns={COLUMNS}
            data={users}
            getRowKey={(row) => row.id}
            onRowClick={openUser}
            emptyMessage={isLoading ? "Loading users…" : "No users found"}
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

      <Drawer open={selectedUserId !== null} onClose={closeDrawer} title={selectedUserEmail ?? "User details"}>
        <UserDetailPanel userId={selectedUserId} />
      </Drawer>
    </div>
  );
}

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
import UserDetailPanel from "@/components/users/UserDetailPanel";
import { useUsers } from "@/hooks/users/useUsers";
import { AdminUserListItem } from "@/services/users/user.types";
import {
  CALC_METHOD_SHORT,
  MADHAB_SHORT,
  SOUND_SHORT,
} from "@/services/prayer-settings/prayer-settings.types";
import { formatDateTime } from "@/utils/format/date";

const SOUND_BADGE: Record<string, "info" | "neutral" | "warning"> = {
  adhan: "info",
  beep: "neutral",
  silent: "warning",
};

const COLUMNS: Column<AdminUserListItem>[] = [
  { key: "email", label: "Email", render: (value) => (value as string) ?? "—" },
  {
    key: "role",
    label: "Role",
    render: (value) => (
      <Badge variant={String(value).toLowerCase() === "admin" ? "info" : "neutral"}>{String(value)}</Badge>
    ),
  },
  {
    key: "confirmed",
    label: "Status",
    render: (value) => (
      <Badge variant={value ? "success" : "warning"}>{value ? "Confirmed" : "Unconfirmed"}</Badge>
    ),
  },
  {
    key: "prayer_calculation",
    label: "Calculation",
    render: (_value, row) => {
      const ps = row.prayer_settings;
      if (!ps) return <span className="text-subtle-foreground">—</span>;
      return (
        <div className={ps.configured ? "" : "opacity-60"}>
          <div className="text-foreground">{CALC_METHOD_SHORT[ps.calc_method] ?? ps.calc_method}</div>
          <div className="text-xs text-muted-foreground">
            {MADHAB_SHORT[ps.madhab] ?? ps.madhab}
            {!ps.configured && " · default"}
          </div>
        </div>
      );
    },
  },
  {
    key: "prayer_sound",
    label: "Sound",
    render: (_value, row) => {
      const ps = row.prayer_settings;
      if (!ps) return <span className="text-subtle-foreground">—</span>;
      if (!ps.notifications_enabled) return <Badge variant="neutral">Notifs off</Badge>;
      return (
        <Badge variant={SOUND_BADGE[ps.sound_pref] ?? "neutral"}>
          {SOUND_SHORT[ps.sound_pref] ?? ps.sound_pref}
        </Badge>
      );
    },
  },
  { key: "created_at", label: "Created", render: (value) => formatDateTime(value as string) },
  {
    key: "last_sign_in_at",
    label: "Last sign-in",
    render: (value) => formatDateTime(value as string | null, "Never"),
  },
];

export default function UsersPage() {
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
        <div className="flex flex-col gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 max-w-sm">
              <label htmlFor="user-search" className="sr-only">
                Search users by email or ID
              </label>
              <Input
                id="user-search"
                type="search"
                placeholder="Search by email or user ID…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-describedby="user-search-hint"
              />
            </div>
            {isSearchPending && <Spinner label="Searching" />}
          </div>
          {search.trim().length > 0 && (
            <p id="user-search-hint" className="text-xs text-subtle-foreground">
              Search only matches users already on the current page — page through results to search elsewhere.
            </p>
          )}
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

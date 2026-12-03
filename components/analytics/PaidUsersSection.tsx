"use client";

import { useState } from "react";
import Badge from "@/components/ui/Badge";
import Drawer from "@/components/ui/Drawer";
import Table, { type Column } from "@/components/ui/Table";
import CountryFlag from "@/components/ui/CountryFlag";
import UserDetailPanel from "@/components/users/UserDetailPanel";
import { AutoRenew, PaidUser, PaidUsersAnalytics } from "@/services/analytics/analytics.types";
import { formatCurrency, formatNumber } from "@/utils/format/number";
import { formatDateTime } from "@/utils/format/date";

const PLAN_LABEL: Record<PaidUser["plan_id"], string> = { LITE_DAILY: "Lite", UNLIMITED: "Pro" };
const PLATFORM: Record<PaidUser["provider"], { label: string; icon: string; invertInDark?: boolean }> = {
  ios: { label: "iOS", icon: "/icons/apple.svg", invertInDark: true },
  android: { label: "Android", icon: "/icons/android.svg" },
  unknown: { label: "Web", icon: "/icons/web.svg" },
};
const AUTO_RENEW: Record<AutoRenew, { label: string; variant: "success" | "warning" | "error" }> = {
  on: { label: "On", variant: "success" },
  off: { label: "Off", variant: "warning" },
  billing_issue: { label: "Billing issue", variant: "error" },
};

const COLUMNS: Column<PaidUser>[] = [
  {
    key: "email",
    label: "User",
    render: (value, row) => (
      <span className="inline-flex items-center gap-2">
        {row.is_guest ? <Badge variant="neutral">Guest</Badge> : ((value as string) ?? "—")}
        {row.is_guest && <span className="font-mono text-xs text-subtle-foreground">{row.user_id.slice(0, 8)}</span>}
        {row.is_test && <Badge variant="warning">Test</Badge>}
      </span>
    ),
  },
  { key: "plan_id", label: "Plan", render: (value) => <Badge variant="info">{PLAN_LABEL[value as PaidUser["plan_id"]] ?? String(value)}</Badge> },
  {
    key: "provider",
    label: "Platform",
    render: (value) => {
      const platform = PLATFORM[value as PaidUser["provider"]];
      return (
        <span className="inline-flex items-center gap-1.5 text-sm text-foreground">
          <img src={platform.icon} alt="" width={16} height={16} className={`h-4 w-4 ${platform.invertInDark ? "dark:invert" : ""}`} />
          {platform.label}
        </span>
      );
    },
  },
  {
    key: "price_amount",
    label: "Price",
    render: (value, row) => formatCurrency(value as number | null, { currency: row.currency_code ?? "USD" }),
  },
  { key: "country_code", label: "Country", render: (value) => <CountryFlag code={value as string | null} /> },
  { key: "created_at", label: "Since", render: (value) => formatDateTime(value as string) },
  { key: "current_period_end", label: "Renews / expires", render: (value) => formatDateTime(value as string | null) },
  {
    key: "auto_renew",
    label: "Auto-renew",
    render: (value) => {
      const state = AUTO_RENEW[value as AutoRenew];
      return <Badge variant={state.variant}>{state.label}</Badge>;
    },
  },
];

export function PaidUsersTable({ data }: { data: PaidUsersAnalytics }) {
  const [selected, setSelected] = useState<PaidUser | null>(null);
  const real = data.users.filter((u) => !u.is_test);
  const autoRenewOff = real.filter((u) => u.auto_renew !== "on").length;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {formatNumber(real.length)} paid users, {formatNumber(autoRenewOff)} with auto-renew off or a billing issue
        {real.length < data.users.length && `, plus ${formatNumber(data.users.length - real.length)} test`}.
      </p>
      <Table<PaidUser>
        columns={COLUMNS}
        data={data.users}
        getRowKey={(row) => row.user_id}
        onRowClick={setSelected}
        emptyMessage="No paid users yet"
      />
      <Drawer open={selected !== null} onClose={() => setSelected(null)} title={selected?.email ?? "User details"}>
        <UserDetailPanel userId={selected?.user_id ?? null} />
      </Drawer>
    </div>
  );
}

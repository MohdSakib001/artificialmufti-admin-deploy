"use client";

import { useEffect, useState } from "react";
import Badge from "@/components/ui/Badge";
import Alert from "@/components/ui/Alert";
import Spinner from "@/components/ui/Spinner";
import { useUserDetail } from "@/hooks/users/useUserDetail";
import { AdminUserDetail, SubscriptionPlanId, SubscriptionStatus } from "@/services/users/user.types";
import { formatDateTime } from "@/utils/format/date";
import CountryFlag from "@/components/ui/CountryFlag";

interface UserDetailPanelProps {
  userId: string | null;
}

const PLAN_BADGE_VARIANT: Record<SubscriptionPlanId, "neutral" | "info" | "success"> = {
  FREE: "neutral",
  LITE_DAILY: "info",
  UNLIMITED: "success",
};

const STATUS_BADGE_VARIANT: Record<string, "success" | "warning" | "error" | "neutral"> = {
  active: "success",
  paused: "warning",
  expired: "neutral",
  canceled: "error",
};

function formatPrice(amount: number | null, currencyCode: string | null): string {
  if (amount === null) return "—";
  if (!currencyCode) return amount.toString();

  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: currencyCode }).format(amount);
  } catch {
    return `${amount} ${currencyCode}`;
  }
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">{title}</h3>
      <div className="rounded-lg border border-border divide-y divide-border">{children}</div>
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 px-3 py-2 text-sm">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className="text-foreground text-right break-all">{value}</span>
    </div>
  );
}

function SubscriptionSection({ subscription }: { subscription: AdminUserDetail["subscription"] }) {
  if (!subscription) {
    return (
      <DetailSection title="Subscription">
        <p className="px-3 py-3 text-sm text-subtle-foreground">No subscription on record</p>
      </DetailSection>
    );
  }

  const statusVariant: "success" | "warning" | "error" | "neutral" =
    STATUS_BADGE_VARIANT[subscription.status as SubscriptionStatus] ?? "neutral";

  return (
    <DetailSection title="Subscription">
      <DetailRow
        label="Plan"
        value={<Badge variant={PLAN_BADGE_VARIANT[subscription.plan_id] ?? "neutral"}>{subscription.plan_id}</Badge>}
      />
      <DetailRow label="Status" value={<Badge variant={statusVariant}>{subscription.status}</Badge>} />
      <DetailRow label="Provider" value={subscription.provider} />
      <DetailRow label="Price" value={formatPrice(subscription.price_amount, subscription.currency_code)} />
      <DetailRow label="Current period start" value={formatDateTime(subscription.current_period_start)} />
      <DetailRow label="Current period end" value={formatDateTime(subscription.current_period_end)} />
      <DetailRow label="Country" value={subscription.country_code ?? "—"} />
      <DetailRow label="Product ID" value={subscription.product_id ?? "—"} />
      <DetailRow label="Last verified" value={formatDateTime(subscription.last_verified_at)} />
    </DetailSection>
  );
}

function UsageSection({ usage }: { usage: AdminUserDetail["usage"] }) {
  if (!usage) {
    return (
      <DetailSection title="Usage">
        <p className="px-3 py-3 text-sm text-subtle-foreground">No usage recorded</p>
      </DetailSection>
    );
  }

  return (
    <DetailSection title="Usage">
      <DetailRow label={`Messages on ${usage.day_key}`} value={usage.day_count} />
    </DetailSection>
  );
}

function ProfileSection({ profile }: { profile: AdminUserDetail["profile"] }) {
  return (
    <DetailSection title="Profile">
      {profile ? (
        <pre className="px-3 py-3 text-xs text-muted-foreground whitespace-pre-wrap break-words">
          {JSON.stringify(profile, null, 2)}
        </pre>
      ) : (
        <p className="px-3 py-3 text-sm text-subtle-foreground">No profile data</p>
      )}
    </DetailSection>
  );
}

export default function UserDetailPanel({ userId }: UserDetailPanelProps) {
  const { detail, isLoading, error } = useUserDetail(userId);
  const [errorDismissed, setErrorDismissed] = useState(false);

  useEffect(() => {
    setErrorDismissed(false);
  }, [userId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner label="Loading user details" />
      </div>
    );
  }

  if (error) {
    return !errorDismissed ? (
      <Alert variant="error" message={error} onDismiss={() => setErrorDismissed(true)} />
    ) : null;
  }

  if (!detail) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-full bg-surface-selected flex items-center justify-center text-sm font-semibold text-muted-foreground shrink-0"
          aria-hidden="true"
        >
          {(detail.email ?? "?").charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground break-all">{detail.email ?? "No email"}</p>
          <p className="text-xs text-muted-foreground break-all">{detail.id}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge variant={detail.role.toLowerCase() === "admin" ? "info" : "neutral"}>{detail.role}</Badge>
        {detail.is_guest ? (
          <Badge variant="neutral">Guest</Badge>
        ) : (
          <Badge variant={detail.confirmed ? "success" : "warning"}>
            {detail.confirmed ? "Confirmed" : "Unconfirmed"}
          </Badge>
        )}
      </div>

      <DetailSection title="Account">
        <DetailRow label="Created" value={formatDateTime(detail.created_at)} />
        <DetailRow label="Last sign-in" value={formatDateTime(detail.last_sign_in_at, "Never")} />
        <DetailRow label="Last seen" value={formatDateTime(detail.profile?.last_seen_at, "Not recorded yet")} />
        <DetailRow label="Country" value={<CountryFlag code={detail.profile?.country_code} />} />
        <DetailRow label="Timezone" value={detail.profile?.timezone ?? "—"} />
      </DetailSection>

      <SubscriptionSection subscription={detail.subscription} />
      <UsageSection usage={detail.usage} />
      <ProfileSection profile={detail.profile} />
    </div>
  );
}

import { AdminUserPrayerSummary } from "@/services/prayer-settings/prayer-settings.types";

export interface AdminUserListItem {
  id: string;
  email: string | null;
  role: string;
  created_at: string;
  last_sign_in_at: string | null;
  confirmed: boolean;
  prayer_settings?: AdminUserPrayerSummary;
}

export interface AdminUsersListParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface AdminUsersListResult {
  users: AdminUserListItem[];
  page: number;
  pageSize: number;
  total: number;
}

export type SubscriptionPlanId = "FREE" | "LITE_DAILY" | "UNLIMITED";

// Backend defines more statuses than were documented; keep the known ones for
// autocomplete while still accepting whatever string the API sends.
export type SubscriptionStatus =
  | "active"
  | "expired"
  | "canceled"
  | "paused"
  | (string & {});

export type SubscriptionProvider = "ios" | "android" | "unknown";

export interface ChatSubscription {
  user_id: string;
  plan_id: SubscriptionPlanId;
  status: SubscriptionStatus;
  provider: SubscriptionProvider;
  product_id: string | null;
  transaction_id: string | null;
  original_transaction_id: string | null;
  purchase_token: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  country_code: string | null;
  currency_code: string | null;
  price_amount: number | null;
  metadata: Record<string, any>;
  last_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ChatUsage {
  user_id: string;
  lifetime_count: number;
  day_key: string;
  day_count: number;
  updated_at: string;
}

export interface AdminUserDetail extends AdminUserListItem {
  profile: Record<string, any> | null;
  subscription: ChatSubscription | null;
  usage: ChatUsage | null;
}

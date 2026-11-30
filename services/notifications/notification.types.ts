export type NotificationTarget = "all" | "users";

export type NotificationExtraData = Record<string, string>;

/** Notification copy keyed by app_languages.code — `{ "en": "...", "ur": "..." }`. */
export type LocalizedText = Record<string, string>;

export interface NotificationTemplate {
  id: string;
  title: LocalizedText;
  body: LocalizedText;
  /** Where tapping it opens — `artificialmufti://...`. */
  link: string | null;
  data: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationTemplatesListParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface NotificationTemplatesListResult {
  templates: NotificationTemplate[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CreateNotificationTemplatePayload {
  title: LocalizedText;
  body: LocalizedText;
  link?: string;
  data?: NotificationExtraData;
}

export interface UpdateNotificationTemplatePayload {
  title?: LocalizedText;
  body?: LocalizedText;
  link?: string;
  data?: NotificationExtraData;
}

export interface DeleteNotificationTemplateResult {
  deleted: true;
  id: string;
}

interface SendTargetAll {
  target: "all";
}

interface SendTargetUsers {
  target: "users";
  user_ids: string[];
}

type SendTargetFields = SendTargetAll | SendTargetUsers;

interface SendAdhocContent {
  title: string;
  body: string;
  notification_id?: undefined;
}

interface SendFromTemplateContent {
  notification_id: string;
  title?: undefined;
  body?: undefined;
}

type SendContentFields = SendAdhocContent | SendFromTemplateContent;

export type SendNotificationPayload = SendTargetFields &
  SendContentFields & { data?: NotificationExtraData };

export interface SendNotificationResult {
  successCount: number;
  failureCount: number;
}

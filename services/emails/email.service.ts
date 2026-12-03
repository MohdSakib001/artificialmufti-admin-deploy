import Http from "@/lib/http-client";

export type EmailAudience = "all" | "free" | "paid";

export interface EmailTemplate {
  key: string;
  name: string;
  subject: string;
  html: string;
  enabled: boolean;
  updated_at: string;
  sent_count: number;
}

export interface EmailSend {
  id: string;
  template_key: string;
  email: string | null;
  status: "queued" | "sending" | "sent" | "failed" | "skipped";
  error: string | null;
  created_at: string;
  sent_at: string | null;
}

export interface EmailHistory {
  sends: EmailSend[];
  sent_today: number;
  daily_limit: number;
}

const BASE = "/admin/emails";

export const EmailService = {
  listTemplates: () => Http.get<{ templates: EmailTemplate[]; events: string[] }>(`${BASE}/templates`),
  saveTemplate: (key: string, body: Pick<EmailTemplate, "name" | "subject" | "html" | "enabled">) =>
    Http.put<typeof body, EmailTemplate>(`${BASE}/templates/${key}`, body),
  deleteTemplate: (key: string) => Http.delete<null>(`${BASE}/templates/${key}`),
  sendTest: (key: string) => Http.post<object, null>(`${BASE}/templates/${key}/test`, {}),
  broadcast: (key: string, audience: EmailAudience) =>
    Http.post<{ audience: EmailAudience }, { queued: number }>(`${BASE}/templates/${key}/broadcast`, { audience }),
  history: () => Http.get<EmailHistory>(`${BASE}/history`),
};

export const EVENT_LABELS: Record<string, string> = {
  welcome: "Welcome (on sign-up)",
  upgrade_nudge: "Upgrade nudge (48h after welcome)",
  purchase: "Purchase thank you",
  paywall: "Hit the free limit",
  inactive: "We miss you (7 days away)",
  billing_issue: "Payment failed",
  cancellation: "Subscription cancelled",
};

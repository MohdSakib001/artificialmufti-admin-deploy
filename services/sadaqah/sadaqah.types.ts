export const SADAQAH_TYPES = ["money", "food", "knowledge", "smile", "time", "forgiveness"] as const;
export type SadaqahType = (typeof SADAQAH_TYPES)[number];

export type ReminderSlot = "morning" | "evening";

export interface SadaqahEntry {
  user_id: string;
  type: SadaqahType;
  recorded_on: string;
  created_at: string;
}

export interface SadaqahEntriesListParams {
  page?: number;
  pageSize?: number;
  user_id?: string;
  type?: string;
}

export interface SadaqahEntriesListResult {
  entries: SadaqahEntry[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/** A row of notification_pool, looked up by its `key`. */
export interface SadaqahReminder {
  id: string;
  key: string;
  title: string;
  body: string;
  updated_at: string;
}

/** null for a slot nobody has written — the cron uses its built-in copy. */
export interface SadaqahReminders {
  morning: SadaqahReminder | null;
  evening: SadaqahReminder | null;
}

export interface UpdateSadaqahReminderPayload {
  title: string;
  body: string;
}

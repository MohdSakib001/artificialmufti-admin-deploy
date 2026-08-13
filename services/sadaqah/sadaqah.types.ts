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

/** Copy keyed by language code — `{ "en": "...", "ur": "..." }`. */
export type LocalizedText = Record<string, string>;

/** One template in a slot's rotation. The cron picks by (pool_group, rotation_index). */
export interface SadaqahReminder {
  id: string;
  title: LocalizedText;
  body: LocalizedText;
  pool_group: string;
  rotation_index: number;
  updated_at: string;
}

/** Both slots' rotations, ordered by rotation_index. */
export interface SadaqahReminders {
  morning: SadaqahReminder[];
  evening: SadaqahReminder[];
}

export interface UpdateSadaqahReminderPayload {
  title: LocalizedText;
  body: LocalizedText;
}

export type ReminderSlot = "morning" | "evening";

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

/**
 * The generic app_config store on the backend is a bag of key → JSON value, read
 * via GET /admin/config and written one key at a time via PATCH /admin/config/:key.
 * We only surface the keys we have UI for; the map keeps the rest opaque.
 */
export type AppConfigMap = Record<string, unknown>;

export interface UpdateConfigPayload {
  value: unknown;
}

export interface UpdateConfigResult {
  key: string;
  value: unknown;
}

export type UpdatePlatform = "ios" | "android";

/**
 * MUST match the keys AppConfigService.getMinSupportedBuild(platform) reads on the
 * backend — this is the single lever that drives the app's forced-update gate.
 */
export const MIN_BUILD_KEYS: Record<UpdatePlatform, string> = {
  ios: "min_supported_build_ios",
  android: "min_supported_build_android",
};

/**
 * MUST match the keys AppConfigService.getSadaqahRemindersEnabled() /
 * getDailyVerseEnabled() read on the backend. Absent means OFF — the crons
 * default to false, so a key that has never been written sends nothing.
 */
export const NOTIFICATION_JOB_KEYS = {
  sadaqah: "sadaqah_reminders_enabled",
  dailyVerse: "daily_verse_enabled",
} as const;

export type NotificationJob = keyof typeof NOTIFICATION_JOB_KEYS;

export interface TalkToMuftiConfig {
  enabled: boolean;
  model: string;
  voiceName: string;
  systemInstruction: string;
  greetingPrompt: string;
  freeDailySessions: number;
  paidDailySessions: number | null;
  maxSessionSeconds: number;
  quranSearchEnabled: boolean;
  thinkingEnabled: boolean;
}

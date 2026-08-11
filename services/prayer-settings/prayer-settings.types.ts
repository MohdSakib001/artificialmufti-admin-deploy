export type CalcMethodKey =
  | "muslimWorldLeague"
  | "egyptian"
  | "karachi"
  | "ummAlQura"
  | "dubai"
  | "qatar"
  | "kuwait"
  | "moonsightingCommittee"
  | "northAmerica"
  | "singapore"
  | "tehran"
  | "turkey";

export type MadhabKey = "shafi" | "hanafi";
export type SoundPref = "adhan" | "beep" | "silent";
export type PrayerKey = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

export interface AdminPrayerPrefs {
  offsets?: Partial<Record<PrayerKey, number>>;
  mute?: Partial<Record<PrayerKey, boolean>>;
  sound_pref?: SoundPref;
  reminder_offset?: number;
  notifications_enabled?: boolean;
}

export interface AdminPrayerSettings {
  user_id: string;
  calc_method: CalcMethodKey;
  madhab: MadhabKey;
  prefs: AdminPrayerPrefs;
  updated_at: string | null;
}

export interface UpdatePrayerSettingsPayload {
  calc_method?: CalcMethodKey;
  madhab?: MadhabKey;
  prefs?: AdminPrayerPrefs;
}

export const PRAYER_KEYS: PrayerKey[] = [
  "fajr",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

export const PRAYER_LABELS: Record<PrayerKey, string> = {
  fajr: "Fajr",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

// Mirrors the app's calc-method / madhab / sound option lists so the admin
// edits the exact same value set the client understands.
export const CALC_METHOD_OPTIONS: { label: string; value: CalcMethodKey }[] = [
  { label: "Umm al-Qura (Makkah)", value: "ummAlQura" },
  { label: "Muslim World League", value: "muslimWorldLeague" },
  { label: "ISNA (North America)", value: "northAmerica" },
  { label: "Egyptian", value: "egyptian" },
  { label: "Karachi", value: "karachi" },
  { label: "Dubai", value: "dubai" },
  { label: "Qatar", value: "qatar" },
  { label: "Kuwait", value: "kuwait" },
  { label: "Moonsighting Committee", value: "moonsightingCommittee" },
  { label: "Singapore", value: "singapore" },
  { label: "Tehran", value: "tehran" },
  { label: "Turkey", value: "turkey" },
];

export const MADHAB_OPTIONS: { label: string; value: MadhabKey }[] = [
  { label: "Standard (Shafi/Maliki/Hanbali)", value: "shafi" },
  { label: "Hanafi", value: "hanafi" },
];

export const SOUND_OPTIONS: { label: string; value: SoundPref }[] = [
  { label: "Adhan", value: "adhan" },
  { label: "Beep", value: "beep" },
  { label: "Silent", value: "silent" },
];

// Short labels for compact table columns.
export const CALC_METHOD_SHORT: Record<CalcMethodKey, string> = {
  ummAlQura: "Umm al-Qura",
  muslimWorldLeague: "MWL",
  northAmerica: "ISNA",
  egyptian: "Egyptian",
  karachi: "Karachi",
  dubai: "Dubai",
  qatar: "Qatar",
  kuwait: "Kuwait",
  moonsightingCommittee: "Moonsighting",
  singapore: "Singapore",
  tehran: "Tehran",
  turkey: "Turkey",
};

export const MADHAB_SHORT: Record<MadhabKey, string> = {
  shafi: "Standard",
  hanafi: "Hanafi",
};

export const SOUND_SHORT: Record<SoundPref, string> = {
  adhan: "Adhan",
  beep: "Beep",
  silent: "Silent",
};

/** Compact prayer-settings summary attached to each user in the admin list. */
export interface AdminUserPrayerSummary {
  calc_method: CalcMethodKey;
  madhab: MadhabKey;
  sound_pref: SoundPref;
  notifications_enabled: boolean;
  /** false → these are defaults; the user hasn't saved settings yet. */
  configured: boolean;
}

"use client";

import { FormEvent, useEffect, useState } from "react";
import { PrayerSettingsService } from "@/services/prayer-settings/prayer-settings.service";
import {
  AdminPrayerSettings,
  CalcMethodKey,
  MadhabKey,
  PRAYER_KEYS,
  PrayerKey,
  SoundPref,
  UpdatePrayerSettingsPayload,
} from "@/services/prayer-settings/prayer-settings.types";

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UsePrayerSettingsFormOptions {
  userId: string;
  settings: AdminPrayerSettings | null;
  onSaved: (settings: AdminPrayerSettings) => void;
}

const ZERO_OFFSETS: Record<PrayerKey, number> = {
  fajr: 0,
  dhuhr: 0,
  asr: 0,
  maghrib: 0,
  isha: 0,
};

const NO_MUTE: Record<PrayerKey, boolean> = {
  fajr: false,
  dhuhr: false,
  asr: false,
  maghrib: false,
  isha: false,
};

function seedOffsets(settings: AdminPrayerSettings | null): Record<PrayerKey, number> {
  return { ...ZERO_OFFSETS, ...(settings?.prefs?.offsets ?? {}) };
}

function seedMute(settings: AdminPrayerSettings | null): Record<PrayerKey, boolean> {
  return { ...NO_MUTE, ...(settings?.prefs?.mute ?? {}) };
}

const clamp = (n: number) => Math.max(-60, Math.min(60, Math.round(n || 0)));

export function usePrayerSettingsForm({
  userId,
  settings,
  onSaved,
}: UsePrayerSettingsFormOptions) {
  const [calcMethod, setCalcMethod] = useState<CalcMethodKey>(
    settings?.calc_method ?? "ummAlQura",
  );
  const [madhab, setMadhab] = useState<MadhabKey>(settings?.madhab ?? "shafi");
  const [soundPref, setSoundPref] = useState<SoundPref>(
    settings?.prefs?.sound_pref ?? "adhan",
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(
    settings?.prefs?.notifications_enabled ?? true,
  );
  const [reminderOffset, setReminderOffset] = useState<number>(
    settings?.prefs?.reminder_offset ?? 20,
  );
  const [offsets, setOffsets] = useState<Record<PrayerKey, number>>(
    seedOffsets(settings),
  );
  const [mute, setMute] = useState<Record<PrayerKey, boolean>>(seedMute(settings));
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Re-seed all fields whenever a different record loads (mirrors useBlogForm).
  useEffect(() => {
    setCalcMethod(settings?.calc_method ?? "ummAlQura");
    setMadhab(settings?.madhab ?? "shafi");
    setSoundPref(settings?.prefs?.sound_pref ?? "adhan");
    setNotificationsEnabled(settings?.prefs?.notifications_enabled ?? true);
    setReminderOffset(settings?.prefs?.reminder_offset ?? 20);
    setOffsets(seedOffsets(settings));
    setMute(seedMute(settings));
    setBanner(null);
  }, [settings]);

  const setOffset = (p: PrayerKey, value: number) =>
    setOffsets((prev) => ({ ...prev, [p]: value }));

  const setMuted = (p: PrayerKey, value: boolean) =>
    setMute((prev) => ({ ...prev, [p]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);
    setIsSubmitting(true);

    const payload: UpdatePrayerSettingsPayload = {
      calc_method: calcMethod,
      madhab,
      prefs: {
        offsets: PRAYER_KEYS.reduce(
          (acc, p) => ({ ...acc, [p]: clamp(offsets[p]) }),
          {} as Record<PrayerKey, number>,
        ),
        mute,
        sound_pref: soundPref,
        reminder_offset: Math.max(0, Math.min(60, Math.round(reminderOffset || 0))),
        notifications_enabled: notificationsEnabled,
      },
    };

    const response = await PrayerSettingsService.update(userId, payload);
    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: "Prayer settings updated" });
      onSaved(response.data);
    } else {
      setBanner({
        variant: "error",
        message: response.error ?? "Failed to save prayer settings",
      });
    }
  };

  return {
    calcMethod,
    setCalcMethod,
    madhab,
    setMadhab,
    soundPref,
    setSoundPref,
    notificationsEnabled,
    setNotificationsEnabled,
    reminderOffset,
    setReminderOffset,
    offsets,
    setOffset,
    mute,
    setMuted,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
  };
}

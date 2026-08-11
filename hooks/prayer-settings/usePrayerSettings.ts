"use client";

import { useCallback, useEffect, useState } from "react";
import { PrayerSettingsService } from "@/services/prayer-settings/prayer-settings.service";
import { AdminPrayerSettings } from "@/services/prayer-settings/prayer-settings.types";

export function usePrayerSettings(userId: string | null) {
  const [settings, setSettings] = useState<AdminPrayerSettings | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    if (!userId) {
      setSettings(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    PrayerSettingsService.getByUserId(userId).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setSettings(response.data);
      } else {
        setSettings(null);
        setError(response.error ?? "Failed to load prayer settings");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [userId, reloadKey]);

  return { settings, isLoading, error, reload };
}

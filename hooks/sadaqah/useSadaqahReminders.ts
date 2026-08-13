"use client";

import { useCallback, useEffect, useState } from "react";
import { SadaqahService } from "@/services/sadaqah/sadaqah.service";
import {
  ReminderSlot,
  SadaqahReminder,
  SadaqahReminders,
  UpdateSadaqahReminderPayload,
} from "@/services/sadaqah/sadaqah.types";

const EMPTY: SadaqahReminders = { morning: [], evening: [] };

export function useSadaqahReminders() {
  const [reminders, setReminders] = useState<SadaqahReminders>(EMPTY);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    SadaqahService.getReminders().then((response) => {
      if (cancelled) return;

      if (response.success && response.data) setReminders(response.data);
      else setError(response.error ?? "Failed to load reminders");
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const save = useCallback(
    async (slot: ReminderSlot, rotationIndex: number, payload: UpdateSadaqahReminderPayload) => {
      setIsSaving(true);
      setError(null);
      const response = await SadaqahService.updateReminder(slot, rotationIndex, payload);
      setIsSaving(false);

      // Merge the server's row in rather than refetching — GET /admin/sadaqah is
      // behind the 30s cache, so a refetch would hand back the pre-write copy.
      if (response.success && response.data) {
        const saved = response.data as SadaqahReminder;
        setReminders((current) => ({
          ...current,
          [slot]: current[slot].map((t) => (t.rotation_index === rotationIndex ? saved : t)),
        }));
        return true;
      }

      setError(response.error ?? "Couldn't save that template.");
      return false;
    },
    []
  );

  return { reminders, isLoading, error, clearError: () => setError(null), isSaving, save };
}

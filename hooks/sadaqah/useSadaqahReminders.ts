"use client";

import { useCallback, useEffect, useState } from "react";
import { SadaqahService } from "@/services/sadaqah/sadaqah.service";
import {
  ReminderSlot,
  SadaqahReminder,
  SadaqahReminders,
  UpdateSadaqahReminderPayload,
} from "@/services/sadaqah/sadaqah.types";

export function useSadaqahReminders() {
  const [reminders, setReminders] = useState<SadaqahReminders>({ morning: null, evening: null });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingSlot, setSavingSlot] = useState<ReminderSlot | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    SadaqahService.getReminders().then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setReminders(response.data);
      } else {
        setError(response.error ?? "Failed to load reminders");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const save = useCallback(async (slot: ReminderSlot, payload: UpdateSadaqahReminderPayload) => {
    setSavingSlot(slot);
    const response = await SadaqahService.updateReminder(slot, payload);
    setSavingSlot(null);

    // Merge the server's row into state rather than refetching — refetching right
    // after a write can race the write itself and momentarily show stale copy.
    if (response.success && response.data) {
      setReminders((current) => ({ ...current, [slot]: response.data as SadaqahReminder }));
    }
    return response;
  }, []);

  return { reminders, isLoading, error, savingSlot, save };
}

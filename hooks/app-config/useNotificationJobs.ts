"use client";

import { useEffect, useState } from "react";
import { AppConfigService } from "@/services/app-config/app-config.service";
import { NOTIFICATION_JOB_KEYS, NotificationJob } from "@/services/app-config/app-config.types";

type JobState = Record<NotificationJob, boolean>;

const ALL_OFF: JobState = { sadaqah: false, dailyVerse: false };

export function useNotificationJobs() {
  const [jobs, setJobs] = useState<JobState>(ALL_OFF);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await AppConfigService.getAll();
      if (cancelled) return;
      if (res.success && res.data) {
        // A key that has never been written is absent, not false — and absent
        // means off, matching the backend's default.
        setJobs({
          sadaqah: res.data[NOTIFICATION_JOB_KEYS.sadaqah] === true,
          dailyVerse: res.data[NOTIFICATION_JOB_KEYS.dailyVerse] === true,
        });
      } else {
        setError(res.error ?? "Couldn't load job settings.");
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setJob = async (job: NotificationJob, next: boolean) => {
    const res = await AppConfigService.setConfig(NOTIFICATION_JOB_KEYS[job], next);
    if (!res.success) {
      setError(res.error ?? "Couldn't save that setting.");
      return false;
    }
    setJobs((prev) => ({ ...prev, [job]: next }));
    return true;
  };

  return { jobs, loading, error, clearError: () => setError(null), setJob };
}

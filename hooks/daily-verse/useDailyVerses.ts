"use client";

import { useCallback, useEffect, useState } from "react";
import { DailyVerseService } from "@/services/daily-verse/daily-verse.service";
import { DailyVerse } from "@/services/daily-verse/daily-verse.types";

export function useDailyVerses() {
  const [verses, setVerses] = useState<DailyVerse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    DailyVerseService.listVerses().then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setVerses(response.data);
      } else {
        setVerses([]);
        setError(response.error ?? "Failed to load daily verses");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  // Mutations merge the server's response directly into local state instead of
  // triggering a full reload() — refetching right after a write can race the write
  // itself (e.g. a lagging read replica/cache) and momentarily show stale data.
  const addVerse = useCallback((created: DailyVerse) => {
    setVerses((current) => [...current, created]);
  }, []);

  const replaceVerse = useCallback((updated: DailyVerse) => {
    setVerses((current) => current.map((v) => (v.id === updated.id ? updated : v)));
  }, []);

  const removeVerse = useCallback((id: string) => {
    setVerses((current) => current.filter((v) => v.id !== id));
  }, []);

  return {
    verses,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
    addVerse,
    replaceVerse,
    removeVerse,
  };
}

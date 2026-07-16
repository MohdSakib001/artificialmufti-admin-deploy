"use client";

import { useEffect, useState } from "react";
import { DailyVerseService } from "@/services/daily-verse/daily-verse.service";
import { DailyVerseScheduleEntry } from "@/services/daily-verse/daily-verse.types";

const PAGE_SIZE = 20;

export function useDailyVerseSchedule() {
  const [schedule, setSchedule] = useState<DailyVerseScheduleEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    DailyVerseService.listSchedule({ page, pageSize: PAGE_SIZE }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setSchedule(response.data.schedule);
        setTotal(response.data.total);
        setTotalPages(response.data.totalPages);
      } else {
        setSchedule([]);
        setError(response.error ?? "Failed to load schedule");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page]);

  return { schedule, total, totalPages, page, setPage, pageSize: PAGE_SIZE, isLoading, error };
}

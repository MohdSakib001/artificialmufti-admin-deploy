"use client";

import { useEffect, useState } from "react";
import { useDebouncedValue } from "@/hooks/shared/useDebouncedValue";
import { SadaqahService } from "@/services/sadaqah/sadaqah.service";
import { SadaqahEntry } from "@/services/sadaqah/sadaqah.types";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export function useSadaqahEntries() {
  const [entries, setEntries] = useState<SadaqahEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [userIdInput, setUserId] = useState("");
  const [type, setType] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debouncedUserId = useDebouncedValue(userIdInput.trim(), SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setPage(1);
  }, [debouncedUserId, type]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    SadaqahService.listEntries({
      page,
      pageSize: PAGE_SIZE,
      user_id: debouncedUserId || undefined,
      type: type || undefined,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setEntries(response.data.entries);
        setTotal(response.data.total);
        setTotalPages(response.data.totalPages);
      } else {
        setEntries([]);
        setError(response.error ?? "Failed to load sadaqah entries");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedUserId, type]);

  return {
    entries,
    total,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    userId: userIdInput,
    setUserId,
    type,
    setType,
    isSearchPending: userIdInput.trim() !== debouncedUserId,
    isLoading,
    error,
  };
}

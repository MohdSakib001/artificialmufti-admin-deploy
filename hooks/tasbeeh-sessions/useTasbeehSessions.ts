"use client";

import { useCallback, useEffect, useState } from "react";
import { TasbeehSessionService } from "@/services/tasbeeh-sessions/tasbeeh-session.service";
import { TasbeehSession } from "@/services/tasbeeh-sessions/tasbeeh-session.types";
import { useDebouncedValue } from "../shared/useDebouncedValue";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export function useTasbeehSessions() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);
  const [userIdInput, setUserIdInput] = useState("");
  const debouncedUserId = useDebouncedValue(userIdInput.trim(), SEARCH_DEBOUNCE_MS);
  const [reloadToken, setReloadToken] = useState(0);

  const [sessions, setSessions] = useState<TasbeehSession[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Any time the (debounced) search term or user filter changes, results start over from page 1.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, debouncedUserId]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    TasbeehSessionService.listSessions({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      user_id: debouncedUserId || undefined,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setSessions(response.data.sessions);
        setTotal(response.data.total);
      } else {
        setSessions([]);
        setTotal(0);
        setError(response.error ?? "Failed to load sessions");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, debouncedUserId, reloadToken]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return {
    sessions,
    total,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    search: searchInput,
    setSearch: setSearchInput,
    userId: userIdInput,
    setUserId: setUserIdInput,
    isSearchPending: searchInput.trim() !== debouncedSearch,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
  };
}

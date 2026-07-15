"use client";

import { useCallback, useEffect, useState } from "react";
import { NotificationService } from "@/services/notifications/notification.service";
import { NotificationTemplate } from "@/services/notifications/notification.types";
import { useDebouncedValue } from "../shared/useDebouncedValue";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export function useNotificationTemplates() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);
  const [reloadToken, setReloadToken] = useState(0);

  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Any time the (debounced) search term changes, results start over from page 1.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    NotificationService.listTemplates({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setTemplates(response.data.templates);
        setTotal(response.data.total);
      } else {
        setTemplates([]);
        setTotal(0);
        setError(response.error ?? "Failed to load notifications");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, reloadToken]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return {
    templates,
    total,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    search: searchInput,
    setSearch: setSearchInput,
    isSearchPending: searchInput.trim() !== debouncedSearch,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
  };
}

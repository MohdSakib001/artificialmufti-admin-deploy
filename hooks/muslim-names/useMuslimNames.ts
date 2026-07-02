"use client";

import { useCallback, useEffect, useState } from "react";
import { MuslimNameService } from "@/services/muslim-names/muslim-name.service";
import { MuslimName, MuslimNameGender } from "@/services/muslim-names/muslim-name.types";
import { useDebouncedValue } from "../shared/useDebouncedValue";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export function useMuslimNames() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);
  const [gender, setGender] = useState<MuslimNameGender | "all">("all");
  const [reloadToken, setReloadToken] = useState(0);

  const [names, setNames] = useState<MuslimName[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Any time the (debounced) search term or gender filter changes, results start over from page 1.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, gender]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    MuslimNameService.listNames({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      gender: gender === "all" ? undefined : gender,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setNames(response.data.names);
        setTotal(response.data.total);
      } else {
        setNames([]);
        setTotal(0);
        setError(response.error ?? "Failed to load names");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, gender, reloadToken]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return {
    names,
    total,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    search: searchInput,
    setSearch: setSearchInput,
    gender,
    setGender,
    isSearchPending: searchInput.trim() !== debouncedSearch,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
  };
}

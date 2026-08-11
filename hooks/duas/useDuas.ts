"use client";

import { useCallback, useEffect, useState } from "react";
import { useDebouncedValue } from "@/hooks/shared/useDebouncedValue";
import { DuaService } from "@/services/duas/dua.service";
import { Dua } from "@/services/duas/dua.types";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export function useDuas() {
  const [duas, setDuas] = useState<Dua[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [searchInput, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const debouncedSearch = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);

  // A filter change means a different result set, so page 1 is the only sane place
  // to land.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, categoryId]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    DuaService.listDuas({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      category_id: categoryId || undefined,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setDuas(response.data.duas);
        setTotal(response.data.total);
        setTotalPages(response.data.totalPages);
      } else {
        setDuas([]);
        setError(response.error ?? "Failed to load duas");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, categoryId, reloadToken]);

  // Mutations merge the server's response into local state rather than triggering a
  // reload() — refetching right after a write can race the write itself.
  const addDua = useCallback((created: Dua) => {
    setDuas((current) => [created, ...current]);
    setTotal((t) => t + 1);
  }, []);

  const replaceDua = useCallback((updated: Dua) => {
    setDuas((current) => current.map((d) => (d.id === updated.id ? { ...d, ...updated } : d)));
  }, []);

  const removeDua = useCallback((id: string) => {
    setDuas((current) => current.filter((d) => d.id !== id));
    setTotal((t) => Math.max(0, t - 1));
  }, []);

  return {
    duas,
    total,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    search: searchInput,
    setSearch,
    categoryId,
    setCategoryId,
    isSearchPending: searchInput.trim() !== debouncedSearch,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
    addDua,
    replaceDua,
    removeDua,
  };
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { ZakaatService } from "@/services/zakaat/zakaat.service";
import { ZakaatAsset } from "@/services/zakaat/zakaat.types";
import { useDebouncedValue } from "../shared/useDebouncedValue";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export function useZakaatAssets() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);
  const [userIdInput, setUserIdInput] = useState("");
  const debouncedUserId = useDebouncedValue(userIdInput.trim(), SEARCH_DEBOUNCE_MS);
  const [categoryId, setCategoryId] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  const [assets, setAssets] = useState<ZakaatAsset[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Any time a (debounced) filter changes, results start over from page 1.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, debouncedUserId, categoryId]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    ZakaatService.listAssets({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      user_id: debouncedUserId || undefined,
      category_id: categoryId || undefined,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setAssets(response.data.assets);
        setTotal(response.data.total);
      } else {
        setAssets([]);
        setTotal(0);
        setError(response.error ?? "Failed to load assets");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, debouncedUserId, categoryId, reloadToken]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return {
    assets,
    total,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    search: searchInput,
    setSearch: setSearchInput,
    userId: userIdInput,
    setUserId: setUserIdInput,
    categoryId,
    setCategoryId,
    isSearchPending: searchInput.trim() !== debouncedSearch,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
  };
}

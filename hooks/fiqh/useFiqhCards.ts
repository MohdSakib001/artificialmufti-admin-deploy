"use client";

import { useCallback, useEffect, useState } from "react";
import { useDebouncedValue } from "@/hooks/shared/useDebouncedValue";
import { FiqhService } from "@/services/fiqh/fiqh.service";
import { FiqhCard } from "@/services/fiqh/fiqh.types";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export function useFiqhCards() {
  const [cards, setCards] = useState<FiqhCard[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [searchInput, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [rulingId, setRulingId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const debouncedSearch = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);

  // A filter change means a different result set, so page 1 is the only sane
  // place to land — page 3 of the old query has nothing to do with the new one.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, categoryId, rulingId]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    FiqhService.listCards({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      category_id: categoryId || undefined,
      ruling_id: rulingId || undefined,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setCards(response.data.cards);
        setTotal(response.data.total);
        setTotalPages(response.data.totalPages);
      } else {
        setCards([]);
        setError(response.error ?? "Failed to load fiqh cards");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, categoryId, rulingId, reloadToken]);

  // Mutations merge the server's response into local state rather than triggering
  // a reload() — refetching right after a write can race the write itself and
  // momentarily show stale data.
  const addCard = useCallback((created: FiqhCard) => {
    setCards((current) => [created, ...current]);
    setTotal((t) => t + 1);
  }, []);

  const replaceCard = useCallback((updated: FiqhCard) => {
    setCards((current) => current.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)));
  }, []);

  const removeCard = useCallback((id: string) => {
    setCards((current) => current.filter((c) => c.id !== id));
    setTotal((t) => Math.max(0, t - 1));
  }, []);

  return {
    cards,
    total,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    search: searchInput,
    setSearch,
    categoryId,
    setCategoryId,
    rulingId,
    setRulingId,
    isSearchPending: searchInput.trim() !== debouncedSearch,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
    addCard,
    replaceCard,
    removeCard,
  };
}

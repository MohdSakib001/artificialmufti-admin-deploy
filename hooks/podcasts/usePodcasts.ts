"use client";

import { useCallback, useEffect, useState } from "react";
import { PodcastService } from "@/services/podcasts/podcast.service";
import { Podcast } from "@/services/podcasts/podcast.types";
import { useDebouncedValue } from "../shared/useDebouncedValue";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export function usePodcasts() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);
  const [categoryInput, setCategoryInput] = useState("");
  const debouncedCategory = useDebouncedValue(categoryInput.trim(), SEARCH_DEBOUNCE_MS);
  const [reloadToken, setReloadToken] = useState(0);

  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Any time the (debounced) search term or category filter changes, results start over from page 1.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, debouncedCategory]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    PodcastService.listPodcasts({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      category: debouncedCategory || undefined,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setPodcasts(response.data.podcasts);
        setTotal(response.data.total);
      } else {
        setPodcasts([]);
        setTotal(0);
        setError(response.error ?? "Failed to load podcasts");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, debouncedCategory, reloadToken]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return {
    podcasts,
    total,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    search: searchInput,
    setSearch: setSearchInput,
    category: categoryInput,
    setCategory: setCategoryInput,
    isSearchPending: searchInput.trim() !== debouncedSearch,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
  };
}

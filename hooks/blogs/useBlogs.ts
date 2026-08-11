"use client";

import { useCallback, useEffect, useState } from "react";
import { BlogService } from "@/services/blogs/blog.service";
import { BlogListItem } from "@/services/blogs/blog.types";
import { useDebouncedValue } from "../shared/useDebouncedValue";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export function useBlogs() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);
  const [reloadToken, setReloadToken] = useState(0);

  const [blogs, setBlogs] = useState<BlogListItem[]>([]);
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

    BlogService.listBlogs({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setBlogs(response.data.blogs);
        setTotal(response.data.total);
      } else {
        setBlogs([]);
        setTotal(0);
        setError(response.error ?? "Failed to load blogs");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, reloadToken]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return {
    blogs,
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

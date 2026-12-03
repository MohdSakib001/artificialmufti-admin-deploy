"use client";

import { useEffect, useState } from "react";
import { UserService } from "@/services/users/user.service";
import { AdminUserListItem, UserTab } from "@/services/users/user.types";
import { useDebouncedValue } from "../shared/useDebouncedValue";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export function useUsers(tab: UserTab = "all") {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);

  const [users, setUsers] = useState<AdminUserListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<Record<UserTab, number> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Any time the (debounced) search term changes, results start over from page 1.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, tab]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    UserService.listUsers({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      tab,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setUsers(response.data.users);
        setTotal(response.data.total);
        setCounts(response.data.counts);
      } else {
        setUsers([]);
        setTotal(0);
        setError(response.error ?? "Failed to load users");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, tab]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return {
    users,
    total,
    counts,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    search: searchInput,
    setSearch: setSearchInput,
    isSearchPending: searchInput.trim() !== debouncedSearch,
    isLoading,
    error,
  };
}

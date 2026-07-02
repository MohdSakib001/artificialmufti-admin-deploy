"use client";

import { useCallback, useEffect, useState } from "react";
import { ConversationService } from "@/services/chat/conversation.service";
import { Conversation } from "@/services/chat/conversation.types";
import { useDebouncedValue } from "../shared/useDebouncedValue";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export type PinnedFilter = "all" | "pinned" | "unpinned";

export function useConversations() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);
  const [userIdInput, setUserIdInput] = useState("");
  const debouncedUserId = useDebouncedValue(userIdInput.trim(), SEARCH_DEBOUNCE_MS);
  const [pinnedFilter, setPinnedFilter] = useState<PinnedFilter>("all");
  const [reloadToken, setReloadToken] = useState(0);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Any time the (debounced) search term, user id, or pinned filter changes, results start over from page 1.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, debouncedUserId, pinnedFilter]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    ConversationService.listConversations({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      user_id: debouncedUserId || undefined,
      pinned: pinnedFilter === "all" ? undefined : pinnedFilter === "pinned",
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setConversations(response.data.conversations);
        setTotal(response.data.total);
      } else {
        setConversations([]);
        setTotal(0);
        setError(response.error ?? "Failed to load conversations");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, debouncedUserId, pinnedFilter, reloadToken]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return {
    conversations,
    total,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    search: searchInput,
    setSearch: setSearchInput,
    userId: userIdInput,
    setUserId: setUserIdInput,
    pinnedFilter,
    setPinnedFilter,
    isSearchPending: searchInput.trim() !== debouncedSearch || userIdInput.trim() !== debouncedUserId,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
  };
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageService } from "@/services/chat/message.service";
import { Message, MessageRole } from "@/services/chat/message.types";
import { useDebouncedValue } from "../shared/useDebouncedValue";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export type RoleFilter = "all" | MessageRole;

export function useMessages() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);
  const [conversationIdInput, setConversationIdInput] = useState("");
  const debouncedConversationId = useDebouncedValue(conversationIdInput.trim(), SEARCH_DEBOUNCE_MS);
  const [userIdInput, setUserIdInput] = useState("");
  const debouncedUserId = useDebouncedValue(userIdInput.trim(), SEARCH_DEBOUNCE_MS);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [reloadToken, setReloadToken] = useState(0);

  const [messages, setMessages] = useState<Message[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Any time the (debounced) search term or filters change, results start over from page 1.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, debouncedConversationId, debouncedUserId, roleFilter]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    MessageService.listMessages({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      conversation_id: debouncedConversationId || undefined,
      user_id: debouncedUserId || undefined,
      role: roleFilter === "all" ? undefined : roleFilter,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setMessages(response.data.messages);
        setTotal(response.data.total);
      } else {
        setMessages([]);
        setTotal(0);
        setError(response.error ?? "Failed to load messages");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, debouncedConversationId, debouncedUserId, roleFilter, reloadToken]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return {
    messages,
    total,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    search: searchInput,
    setSearch: setSearchInput,
    conversationId: conversationIdInput,
    setConversationId: setConversationIdInput,
    userId: userIdInput,
    setUserId: setUserIdInput,
    roleFilter,
    setRoleFilter,
    isSearchPending:
      searchInput.trim() !== debouncedSearch ||
      conversationIdInput.trim() !== debouncedConversationId ||
      userIdInput.trim() !== debouncedUserId,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
  };
}

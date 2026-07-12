"use client";

import { useCallback, useEffect, useState } from "react";
import { SupportTicketService } from "@/services/support-tickets/support-ticket.service";
import { SupportTicketListItem, TicketStatus } from "@/services/support-tickets/support-ticket.types";
import { useDebouncedValue } from "../shared/useDebouncedValue";

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 350;

export type TicketStatusFilter = TicketStatus | "all";

export function useTickets() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput.trim(), SEARCH_DEBOUNCE_MS);
  const [status, setStatus] = useState<TicketStatusFilter>("all");
  const [reloadToken, setReloadToken] = useState(0);

  const [tickets, setTickets] = useState<SupportTicketListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Any time the (debounced) search term or status filter changes, results start over from page 1.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    SupportTicketService.listTickets({
      page,
      pageSize: PAGE_SIZE,
      search: debouncedSearch || undefined,
      status: status === "all" ? undefined : status,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setTickets(response.data.tickets);
        setTotal(response.data.total);
      } else {
        setTickets([]);
        setTotal(0);
        setError(response.error ?? "Failed to load tickets");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, status, reloadToken]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return {
    tickets,
    total,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    search: searchInput,
    setSearch: setSearchInput,
    isSearchPending: searchInput.trim() !== debouncedSearch,
    status,
    setStatus,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
  };
}

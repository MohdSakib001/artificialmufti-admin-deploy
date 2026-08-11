"use client";

import { useCallback, useEffect, useState } from "react";
import { SupportTicketService } from "@/services/support-tickets/support-ticket.service";
import { SupportMessage } from "@/services/support-tickets/support-ticket.types";

const LOAD_MORE_LIMIT = 30;

interface UseTicketMessagesArgs {
  ticketNumber: string;
  initialMessages: SupportMessage[];
  initialTotal: number;
}

export function useTicketMessages({ ticketNumber, initialMessages, initialTotal }: UseTicketMessagesArgs) {
  const [messages, setMessages] = useState(initialMessages);
  const [total, setTotal] = useState(initialTotal);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset the thread whenever the ticket detail refetches with a fresh seed (e.g. after sending a reply).
  useEffect(() => {
    setMessages(initialMessages);
    setTotal(initialTotal);
  }, [ticketNumber, initialMessages, initialTotal]);

  const loadEarlier = useCallback(async () => {
    setIsLoadingMore(true);
    setError(null);

    const response = await SupportTicketService.getMessages(ticketNumber, {
      offset: messages.length,
      limit: LOAD_MORE_LIMIT,
    });

    if (response.success && response.data) {
      setMessages((current) => [...response.data!.messages, ...current]);
      setTotal(response.data.total);
    } else {
      setError(response.error ?? "Failed to load earlier messages");
    }
    setIsLoadingMore(false);
  }, [ticketNumber, messages.length]);

  return {
    messages,
    total,
    hasMore: messages.length < total,
    isLoadingMore,
    error,
    loadEarlier,
  };
}

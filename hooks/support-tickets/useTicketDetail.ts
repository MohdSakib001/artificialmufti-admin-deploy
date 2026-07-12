"use client";

import { useCallback, useEffect, useState } from "react";
import { SupportTicketService } from "@/services/support-tickets/support-ticket.service";
import { SupportTicket } from "@/services/support-tickets/support-ticket.types";

export function useTicketDetail(ticketNumber: string | null) {
  const [detail, setDetail] = useState<SupportTicket | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (ticketNumber === null) {
      setDetail(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    SupportTicketService.getTicket(ticketNumber).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setDetail(response.data);
      } else {
        setDetail(null);
        setError(response.error ?? "Failed to load ticket");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [ticketNumber, reloadToken]);

  return { detail, isLoading, error, reload: useCallback(() => setReloadToken((t) => t + 1), []) };
}

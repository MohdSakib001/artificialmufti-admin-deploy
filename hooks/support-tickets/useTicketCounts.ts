"use client";

import { useCallback, useEffect, useState } from "react";
import { SupportTicketService } from "@/services/support-tickets/support-ticket.service";
import { TicketCounts } from "@/services/support-tickets/support-ticket.types";

export function useTicketCounts() {
  const [counts, setCounts] = useState<TicketCounts | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    SupportTicketService.getCounts().then((response) => {
      if (cancelled) return;
      if (response.success && response.data) {
        setCounts(response.data);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  return { counts, reload: useCallback(() => setReloadToken((t) => t + 1), []) };
}

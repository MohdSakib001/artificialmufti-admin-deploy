"use client";

import { useCallback, useState } from "react";
import { SupportTicketService } from "@/services/support-tickets/support-ticket.service";
import { UpdateTicketStatusPayload } from "@/services/support-tickets/support-ticket.types";

export function useUpdateTicketStatus() {
  const [isUpdating, setIsUpdating] = useState(false);

  const updateStatus = useCallback(async (ticketNumber: string, payload: UpdateTicketStatusPayload) => {
    setIsUpdating(true);
    const response = await SupportTicketService.updateStatus(ticketNumber, payload);
    setIsUpdating(false);
    return response;
  }, []);

  return { isUpdating, updateStatus };
}

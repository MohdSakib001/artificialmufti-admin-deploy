"use client";

import { useCallback, useState } from "react";
import { SupportTicketService } from "@/services/support-tickets/support-ticket.service";
import { SendTicketMessagePayload } from "@/services/support-tickets/support-ticket.types";

export function useSendTicketMessage() {
  const [isSending, setIsSending] = useState(false);

  const sendMessage = useCallback(async (ticketNumber: string, payload: SendTicketMessagePayload) => {
    setIsSending(true);
    const response = await SupportTicketService.sendMessage(ticketNumber, payload);
    setIsSending(false);
    return response;
  }, []);

  return { isSending, sendMessage };
}

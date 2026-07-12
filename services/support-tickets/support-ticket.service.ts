import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  SendTicketMessagePayload,
  SupportTicket,
  TicketCounts,
  TicketMessagesParams,
  TicketMessagesResult,
  TicketsListParams,
  TicketsListResult,
  UpdateTicketStatusPayload,
} from "./support-ticket.types";

const TICKETS_BASE_URL = "/admin/support/tickets";

export class SupportTicketService {
  static listTickets(params: TicketsListParams): Promise<ApiResponse<TicketsListResult>> {
    return Http.get<TicketsListResult>(TICKETS_BASE_URL, { params });
  }

  static getCounts(): Promise<ApiResponse<TicketCounts>> {
    return Http.get<TicketCounts>(`${TICKETS_BASE_URL}/counts`);
  }

  static getTicket(ticketNumber: string): Promise<ApiResponse<SupportTicket>> {
    return Http.get<SupportTicket>(`${TICKETS_BASE_URL}/${encodeURIComponent(ticketNumber)}`);
  }

  static getMessages(
    ticketNumber: string,
    params: TicketMessagesParams
  ): Promise<ApiResponse<TicketMessagesResult>> {
    return Http.get<TicketMessagesResult>(`${TICKETS_BASE_URL}/${encodeURIComponent(ticketNumber)}/messages`, {
      params,
    });
  }

  static sendMessage(
    ticketNumber: string,
    payload: SendTicketMessagePayload
  ): Promise<ApiResponse<SupportTicket>> {
    return Http.post<SendTicketMessagePayload, SupportTicket>(
      `${TICKETS_BASE_URL}/${encodeURIComponent(ticketNumber)}/messages`,
      payload
    );
  }

  static updateStatus(
    ticketNumber: string,
    payload: UpdateTicketStatusPayload
  ): Promise<ApiResponse<SupportTicket>> {
    return Http.patch<UpdateTicketStatusPayload, SupportTicket>(
      `${TICKETS_BASE_URL}/${encodeURIComponent(ticketNumber)}/status`,
      payload
    );
  }
}

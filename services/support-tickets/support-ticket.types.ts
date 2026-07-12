export type TicketStatus = "open" | "in_review" | "resolved" | "closed";

export interface TicketUser {
  id: string;
  email: string;
}

export interface SupportMessage {
  id: string;
  ticket_number: string;
  message: string;
  attachments: string[] | null;
  sender_type: "user" | "admin";
  created_at: string;
}

export interface SupportTicketListItem {
  ticket_number: string;
  status: TicketStatus;
  category: string;
  description: string;
  transaction_id: string | null;
  contact_email: string | null;
  created_at: string;
  resolved_at: string | null;
  user: TicketUser;
}

// Full row returned by GET /:ticketNumber — list endpoint only returns SupportTicketListItem's fields.
export interface SupportTicket extends SupportTicketListItem {
  support_messages: SupportMessage[];
  total_messages: number;
}

export interface TicketsListParams {
  status?: TicketStatus;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface TicketsListResult {
  tickets: SupportTicketListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface TicketCounts {
  all: number;
  open: number;
  in_review: number;
  resolved: number;
  closed: number;
}

export interface TicketMessagesParams {
  offset?: number;
  limit?: number;
}

export interface TicketMessagesResult {
  messages: SupportMessage[];
  total: number;
  hasMore: boolean;
}

export interface SendTicketMessagePayload {
  message: string;
  attachments?: string[];
}

export interface UpdateTicketStatusPayload {
  status: TicketStatus;
}

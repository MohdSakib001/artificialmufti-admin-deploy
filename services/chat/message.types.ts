export type MessageRole = "user" | "assistant";

export interface Message {
  id: string;
  conversation_id: string;
  user_id: string;
  role: MessageRole;
  content: string;
  token_usage: number;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface MessagesListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  conversation_id?: string;
  user_id?: string;
  role?: MessageRole;
}

export interface MessagesListResult {
  messages: Message[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CreateMessagePayload {
  conversation_id: string;
  user_id: string;
  role: MessageRole;
  content: string;
  token_usage?: number;
  metadata?: Record<string, unknown>;
}

export interface UpdateMessagePayload {
  role?: MessageRole;
  content?: string;
  token_usage?: number;
  metadata?: Record<string, unknown>;
}

export interface DeleteMessageResult {
  deleted: true;
  id: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  pinned: boolean;
  summary: string | null;
  created_at: string;
}

export interface ConversationsListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  user_id?: string;
  pinned?: boolean;
}

export interface ConversationsListResult {
  conversations: Conversation[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CreateConversationPayload {
  user_id: string;
  title: string;
  pinned?: boolean;
  summary?: string;
}

export interface UpdateConversationPayload {
  title?: string;
  pinned?: boolean;
  summary?: string;
}

export interface DeleteConversationResult {
  deleted: true;
  id: string;
}

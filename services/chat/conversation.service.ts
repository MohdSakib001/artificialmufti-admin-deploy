import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  Conversation,
  ConversationsListParams,
  ConversationsListResult,
  CreateConversationPayload,
  DeleteConversationResult,
  UpdateConversationPayload,
} from "./conversation.types";

const CONVERSATIONS_BASE_URL = "/admin/chat/conversations";

export class ConversationService {
  static listConversations(params: ConversationsListParams): Promise<ApiResponse<ConversationsListResult>> {
    return Http.get<ConversationsListResult>(CONVERSATIONS_BASE_URL, { params });
  }

  static getConversation(id: string): Promise<ApiResponse<Conversation>> {
    return Http.get<Conversation>(`${CONVERSATIONS_BASE_URL}/${encodeURIComponent(id)}`);
  }

  static createConversation(payload: CreateConversationPayload): Promise<ApiResponse<Conversation>> {
    return Http.post<CreateConversationPayload, Conversation>(CONVERSATIONS_BASE_URL, payload);
  }

  static updateConversation(id: string, payload: UpdateConversationPayload): Promise<ApiResponse<Conversation>> {
    return Http.patch<UpdateConversationPayload, Conversation>(`${CONVERSATIONS_BASE_URL}/${encodeURIComponent(id)}`, payload);
  }

  static deleteConversation(id: string): Promise<ApiResponse<DeleteConversationResult>> {
    return Http.delete<DeleteConversationResult>(`${CONVERSATIONS_BASE_URL}/${encodeURIComponent(id)}`);
  }
}

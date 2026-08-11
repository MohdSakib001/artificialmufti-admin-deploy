import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  CreateMessagePayload,
  DeleteMessageResult,
  Message,
  MessagesListParams,
  MessagesListResult,
  UpdateMessagePayload,
} from "./message.types";

const MESSAGES_BASE_URL = "/admin/chat/messages";

export class MessageService {
  static listMessages(params: MessagesListParams): Promise<ApiResponse<MessagesListResult>> {
    return Http.get<MessagesListResult>(MESSAGES_BASE_URL, { params });
  }

  static getMessage(id: string): Promise<ApiResponse<Message>> {
    return Http.get<Message>(`${MESSAGES_BASE_URL}/${encodeURIComponent(id)}`);
  }

  static createMessage(payload: CreateMessagePayload): Promise<ApiResponse<Message>> {
    return Http.post<CreateMessagePayload, Message>(MESSAGES_BASE_URL, payload);
  }

  static updateMessage(id: string, payload: UpdateMessagePayload): Promise<ApiResponse<Message>> {
    return Http.patch<UpdateMessagePayload, Message>(`${MESSAGES_BASE_URL}/${encodeURIComponent(id)}`, payload);
  }

  static deleteMessage(id: string): Promise<ApiResponse<DeleteMessageResult>> {
    return Http.delete<DeleteMessageResult>(`${MESSAGES_BASE_URL}/${encodeURIComponent(id)}`);
  }
}

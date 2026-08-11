import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  CreateTasbeehSessionPayload,
  DeleteTasbeehSessionResult,
  TasbeehSession,
  TasbeehSessionsListParams,
  TasbeehSessionsListResult,
  UpdateTasbeehSessionPayload,
} from "./tasbeeh-session.types";

const TASBEEH_SESSIONS_BASE_URL = "/admin/tasbeeh-sessions";

export class TasbeehSessionService {
  static listSessions(params: TasbeehSessionsListParams): Promise<ApiResponse<TasbeehSessionsListResult>> {
    return Http.get<TasbeehSessionsListResult>(TASBEEH_SESSIONS_BASE_URL, { params });
  }

  static getSession(id: string): Promise<ApiResponse<TasbeehSession>> {
    return Http.get<TasbeehSession>(`${TASBEEH_SESSIONS_BASE_URL}/${encodeURIComponent(id)}`);
  }

  static createSession(payload: CreateTasbeehSessionPayload): Promise<ApiResponse<TasbeehSession>> {
    return Http.post<CreateTasbeehSessionPayload, TasbeehSession>(TASBEEH_SESSIONS_BASE_URL, payload);
  }

  static updateSession(
    id: string,
    payload: UpdateTasbeehSessionPayload
  ): Promise<ApiResponse<TasbeehSession>> {
    return Http.patch<UpdateTasbeehSessionPayload, TasbeehSession>(
      `${TASBEEH_SESSIONS_BASE_URL}/${encodeURIComponent(id)}`,
      payload
    );
  }

  static deleteSession(id: string): Promise<ApiResponse<DeleteTasbeehSessionResult>> {
    return Http.delete<DeleteTasbeehSessionResult>(`${TASBEEH_SESSIONS_BASE_URL}/${encodeURIComponent(id)}`);
  }
}

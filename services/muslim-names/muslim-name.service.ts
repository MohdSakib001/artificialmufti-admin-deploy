import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  CreateMuslimNamePayload,
  DeleteMuslimNameResult,
  MuslimName,
  MuslimNamesListParams,
  MuslimNamesListResult,
  UpdateMuslimNamePayload,
} from "./muslim-name.types";

const MUSLIM_NAMES_BASE_URL = "/admin/muslim-names";

export class MuslimNameService {
  static listNames(params: MuslimNamesListParams): Promise<ApiResponse<MuslimNamesListResult>> {
    return Http.get<MuslimNamesListResult>(MUSLIM_NAMES_BASE_URL, { params });
  }

  static getName(id: number): Promise<ApiResponse<MuslimName>> {
    return Http.get<MuslimName>(`${MUSLIM_NAMES_BASE_URL}/${id}`);
  }

  static createName(payload: CreateMuslimNamePayload): Promise<ApiResponse<MuslimName>> {
    return Http.post<CreateMuslimNamePayload, MuslimName>(MUSLIM_NAMES_BASE_URL, payload);
  }

  static updateName(id: number, payload: UpdateMuslimNamePayload): Promise<ApiResponse<MuslimName>> {
    return Http.patch<UpdateMuslimNamePayload, MuslimName>(`${MUSLIM_NAMES_BASE_URL}/${id}`, payload);
  }

  static deleteName(id: number): Promise<ApiResponse<DeleteMuslimNameResult>> {
    return Http.delete<DeleteMuslimNameResult>(`${MUSLIM_NAMES_BASE_URL}/${id}`);
  }
}

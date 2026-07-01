import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  CreateRecitationPayload,
  DeleteRecitationResult,
  Recitation,
  RecitationsListParams,
  RecitationsListResult,
  UpdateRecitationPayload,
} from "./recitation.types";

const RECITATIONS_BASE_URL = "/admin/recitations";

export class RecitationService {
  static listRecitations(params: RecitationsListParams): Promise<ApiResponse<RecitationsListResult>> {
    return Http.get<RecitationsListResult>(RECITATIONS_BASE_URL, { params });
  }

  static getRecitation(surahNumber: number): Promise<ApiResponse<Recitation>> {
    return Http.get<Recitation>(`${RECITATIONS_BASE_URL}/${surahNumber}`);
  }

  static createRecitation(payload: CreateRecitationPayload): Promise<ApiResponse<Recitation>> {
    return Http.post<CreateRecitationPayload, Recitation>(RECITATIONS_BASE_URL, payload);
  }

  static updateRecitation(
    surahNumber: number,
    payload: UpdateRecitationPayload
  ): Promise<ApiResponse<Recitation>> {
    return Http.patch<UpdateRecitationPayload, Recitation>(`${RECITATIONS_BASE_URL}/${surahNumber}`, payload);
  }

  static deleteRecitation(surahNumber: number): Promise<ApiResponse<DeleteRecitationResult>> {
    return Http.delete<DeleteRecitationResult>(`${RECITATIONS_BASE_URL}/${surahNumber}`);
  }
}

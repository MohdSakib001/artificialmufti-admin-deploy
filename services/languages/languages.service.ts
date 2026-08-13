import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  AppLanguage,
  CreateLanguagePayload,
  DeleteLanguageResult,
  UpdateLanguagePayload,
} from "./languages.types";

const LANGUAGES_BASE_URL = "/admin/languages";

export class LanguagesService {
  /**
   * Every language, active or not — unpaginated. The app-facing read only ever
   * returns active rows; managing the inactive ones is what this screen is for.
   */
  static list(): Promise<ApiResponse<AppLanguage[]>> {
    return Http.get<AppLanguage[]>(LANGUAGES_BASE_URL);
  }

  static create(payload: CreateLanguagePayload): Promise<ApiResponse<AppLanguage>> {
    return Http.post<CreateLanguagePayload, AppLanguage>(LANGUAGES_BASE_URL, payload);
  }

  /** The activity switch is an ordinary field patch: `{ is_active }`. */
  static update(code: string, payload: UpdateLanguagePayload): Promise<ApiResponse<AppLanguage>> {
    return Http.patch<UpdateLanguagePayload, AppLanguage>(
      `${LANGUAGES_BASE_URL}/${encodeURIComponent(code)}`,
      payload
    );
  }

  static remove(code: string): Promise<ApiResponse<DeleteLanguageResult>> {
    return Http.delete<DeleteLanguageResult>(`${LANGUAGES_BASE_URL}/${encodeURIComponent(code)}`);
  }
}

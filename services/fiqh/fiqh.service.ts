import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  CreatedFiqhCard,
  CreateFiqhCardPayload,
  CreateFiqhCategoryPayload,
  DeleteResult,
  FiqhCard,
  FiqhCardsListParams,
  FiqhCardsListResult,
  FiqhCategory,
  FiqhRuling,
  UpdateFiqhCardPayload,
  UpdateFiqhCategoryPayload,
} from "./fiqh.types";

const FIQH_BASE_URL = "/admin/fiqh";

export class FiqhService {
  // ── Cards ──────────────────────────────────────────────────────────────────

  static listCards(params: FiqhCardsListParams): Promise<ApiResponse<FiqhCardsListResult>> {
    return Http.get<FiqhCardsListResult>(`${FIQH_BASE_URL}/cards`, { params });
  }

  static getCard(id: string): Promise<ApiResponse<FiqhCard>> {
    return Http.get<FiqhCard>(`${FIQH_BASE_URL}/cards/${encodeURIComponent(id)}`);
  }

  /** Creating a card announces it to every device unless `notify: false`. */
  static createCard(payload: CreateFiqhCardPayload): Promise<ApiResponse<CreatedFiqhCard>> {
    return Http.post<CreateFiqhCardPayload, CreatedFiqhCard>(`${FIQH_BASE_URL}/cards`, payload);
  }

  static updateCard(id: string, payload: UpdateFiqhCardPayload): Promise<ApiResponse<FiqhCard>> {
    return Http.patch<UpdateFiqhCardPayload, FiqhCard>(
      `${FIQH_BASE_URL}/cards/${encodeURIComponent(id)}`,
      payload
    );
  }

  static deleteCard(id: string): Promise<ApiResponse<DeleteResult>> {
    return Http.delete<DeleteResult>(`${FIQH_BASE_URL}/cards/${encodeURIComponent(id)}`);
  }

  // ── Categories ─────────────────────────────────────────────────────────────

  static listCategories(): Promise<ApiResponse<FiqhCategory[]>> {
    return Http.get<FiqhCategory[]>(`${FIQH_BASE_URL}/categories`);
  }

  static createCategory(payload: CreateFiqhCategoryPayload): Promise<ApiResponse<FiqhCategory>> {
    return Http.post<CreateFiqhCategoryPayload, FiqhCategory>(`${FIQH_BASE_URL}/categories`, payload);
  }

  static updateCategory(id: string, payload: UpdateFiqhCategoryPayload): Promise<ApiResponse<FiqhCategory>> {
    return Http.patch<UpdateFiqhCategoryPayload, FiqhCategory>(
      `${FIQH_BASE_URL}/categories/${encodeURIComponent(id)}`,
      payload
    );
  }

  static deleteCategory(id: string): Promise<ApiResponse<DeleteResult>> {
    return Http.delete<DeleteResult>(`${FIQH_BASE_URL}/categories/${encodeURIComponent(id)}`);
  }

  // ── Rulings ────────────────────────────────────────────────────────────────

  /**
   * Read-only by design — the API exposes no write route. The seven ruling classes
   * are settled Islamic taxonomy, not editorial content; an admin inventing an
   * eighth would be a correctness problem, not a flexibility win.
   */
  static listRulings(): Promise<ApiResponse<FiqhRuling[]>> {
    return Http.get<FiqhRuling[]>(`${FIQH_BASE_URL}/rulings`);
  }
}

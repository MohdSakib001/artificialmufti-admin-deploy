import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  CreateZakaatCategoryPayload,
  DeleteZakaatCategoryResult,
  UpdateZakaatCategoryPayload,
  ZakaatCategory,
} from "./zakaat.types";

const ZAKAAT_BASE_URL = "/admin/zakaat";

export class ZakaatService {
  static listCategories(): Promise<ApiResponse<ZakaatCategory[]>> {
    return Http.get<ZakaatCategory[]>(`${ZAKAAT_BASE_URL}/categories`);
  }

  static getCategory(id: string): Promise<ApiResponse<ZakaatCategory>> {
    return Http.get<ZakaatCategory>(`${ZAKAAT_BASE_URL}/categories/${encodeURIComponent(id)}`);
  }

  static createCategory(payload: CreateZakaatCategoryPayload): Promise<ApiResponse<ZakaatCategory>> {
    return Http.post<CreateZakaatCategoryPayload, ZakaatCategory>(`${ZAKAAT_BASE_URL}/categories`, payload);
  }

  static updateCategory(id: string, payload: UpdateZakaatCategoryPayload): Promise<ApiResponse<ZakaatCategory>> {
    return Http.patch<UpdateZakaatCategoryPayload, ZakaatCategory>(
      `${ZAKAAT_BASE_URL}/categories/${encodeURIComponent(id)}`,
      payload
    );
  }

  static deleteCategory(id: string): Promise<ApiResponse<DeleteZakaatCategoryResult>> {
    return Http.delete<DeleteZakaatCategoryResult>(`${ZAKAAT_BASE_URL}/categories/${encodeURIComponent(id)}`);
  }
}

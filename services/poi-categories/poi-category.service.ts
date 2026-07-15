import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  CreatePoiCategoryPayload,
  DeletePoiCategoryResult,
  PoiCategory,
  UpdatePoiCategoryPayload,
} from "./poi-category.types";

const POI_CATEGORIES_BASE_URL = "/admin/poi-categories";

export class PoiCategoryService {
  static listCategories(): Promise<ApiResponse<PoiCategory[]>> {
    return Http.get<PoiCategory[]>(POI_CATEGORIES_BASE_URL);
  }

  static getCategory(id: string): Promise<ApiResponse<PoiCategory>> {
    return Http.get<PoiCategory>(`${POI_CATEGORIES_BASE_URL}/${encodeURIComponent(id)}`);
  }

  static createCategory(payload: CreatePoiCategoryPayload): Promise<ApiResponse<PoiCategory>> {
    return Http.post<CreatePoiCategoryPayload, PoiCategory>(POI_CATEGORIES_BASE_URL, payload);
  }

  static updateCategory(id: string, payload: UpdatePoiCategoryPayload): Promise<ApiResponse<PoiCategory>> {
    return Http.patch<UpdatePoiCategoryPayload, PoiCategory>(
      `${POI_CATEGORIES_BASE_URL}/${encodeURIComponent(id)}`,
      payload
    );
  }

  static deleteCategory(id: string): Promise<ApiResponse<DeletePoiCategoryResult>> {
    return Http.delete<DeletePoiCategoryResult>(`${POI_CATEGORIES_BASE_URL}/${encodeURIComponent(id)}`);
  }
}

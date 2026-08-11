import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  CreateDuaCategoryPayload,
  CreateDuaPayload,
  DeleteResult,
  Dua,
  DuaCategory,
  DuasListParams,
  DuasListResult,
  UpdateDuaCategoryPayload,
  UpdateDuaPayload,
} from "./dua.types";

const DUAS_BASE_URL = "/admin/duas";

export class DuaService {
  // ── Duas ───────────────────────────────────────────────────────────────────

  static listDuas(params: DuasListParams): Promise<ApiResponse<DuasListResult>> {
    return Http.get<DuasListResult>(DUAS_BASE_URL, { params });
  }

  static getDua(id: string): Promise<ApiResponse<Dua>> {
    return Http.get<Dua>(`${DUAS_BASE_URL}/${encodeURIComponent(id)}`);
  }

  static createDua(payload: CreateDuaPayload): Promise<ApiResponse<Dua>> {
    return Http.post<CreateDuaPayload, Dua>(DUAS_BASE_URL, payload);
  }

  static updateDua(id: string, payload: UpdateDuaPayload): Promise<ApiResponse<Dua>> {
    return Http.patch<UpdateDuaPayload, Dua>(`${DUAS_BASE_URL}/${encodeURIComponent(id)}`, payload);
  }

  static deleteDua(id: string): Promise<ApiResponse<DeleteResult>> {
    return Http.delete<DeleteResult>(`${DUAS_BASE_URL}/${encodeURIComponent(id)}`);
  }

  // ── Categories ─────────────────────────────────────────────────────────────

  static listCategories(): Promise<ApiResponse<DuaCategory[]>> {
    return Http.get<DuaCategory[]>(`${DUAS_BASE_URL}/categories`);
  }

  static createCategory(payload: CreateDuaCategoryPayload): Promise<ApiResponse<DuaCategory>> {
    return Http.post<CreateDuaCategoryPayload, DuaCategory>(`${DUAS_BASE_URL}/categories`, payload);
  }

  static updateCategory(id: string, payload: UpdateDuaCategoryPayload): Promise<ApiResponse<DuaCategory>> {
    return Http.patch<UpdateDuaCategoryPayload, DuaCategory>(
      `${DUAS_BASE_URL}/categories/${encodeURIComponent(id)}`,
      payload
    );
  }

  static deleteCategory(id: string): Promise<ApiResponse<DeleteResult>> {
    return Http.delete<DeleteResult>(`${DUAS_BASE_URL}/categories/${encodeURIComponent(id)}`);
  }
}

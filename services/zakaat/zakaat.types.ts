export interface ZakaatCategory {
  id: string;
  label: string;
  icon: string;
  zakaatable: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CreateZakaatCategoryPayload {
  id: string;
  label: string;
  icon: string;
  zakaatable?: boolean;
  is_active?: boolean;
  sort_order?: number;
}

export type UpdateZakaatCategoryPayload = Partial<Omit<CreateZakaatCategoryPayload, "id">>;

export interface DeleteZakaatCategoryResult {
  deleted: true;
  id: string;
}

export interface ZakaatAsset {
  id: string;
  user_id: string;
  category_id: string;
  name: string;
  value: number;
  created_at: string;
  updated_at: string;
}

export interface ZakaatAssetsListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  user_id?: string;
  category_id?: string;
}

export interface ZakaatAssetsListResult {
  assets: ZakaatAsset[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

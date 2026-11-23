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

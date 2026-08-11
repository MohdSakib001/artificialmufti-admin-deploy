export interface PoiCategory {
  id: string;
  label: string;
  icon: string | null;
  overpass_filter: string | null;
  google_included_type: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CreatePoiCategoryPayload {
  id: string;
  label: string;
  icon?: string;
  overpass_filter?: string;
  google_included_type?: string;
  is_active?: boolean;
  sort_order?: number;
}

export type UpdatePoiCategoryPayload = Partial<Omit<CreatePoiCategoryPayload, "id">>;

export interface DeletePoiCategoryResult {
  success: true;
  id: string;
}

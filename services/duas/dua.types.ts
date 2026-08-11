export interface DuaCategory {
  id: string;
  label: string;
  /** Key into the app's icon registry (src/constants/icons.ts). */
  icon: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Dua {
  id: string;
  category_id: string;
  title: string;
  arabic_text: string;
  transliteration: string;
  english_meaning: string;
  urdu_meaning: string | null;
  source: string | null;
  reference: string | null;
  authenticity: string | null;
  occasion: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  category?: Pick<DuaCategory, "id" | "label"> | null;
}

export interface CreateDuaPayload {
  category_id: string;
  title: string;
  arabic_text: string;
  transliteration: string;
  english_meaning: string;
  urdu_meaning?: string;
  source?: string;
  reference?: string;
  authenticity?: string;
  occasion?: string;
  is_active?: boolean;
  sort_order?: number;
}

export type UpdateDuaPayload = Partial<CreateDuaPayload>;

export interface CreateDuaCategoryPayload {
  id: string;
  label: string;
  icon: string;
  is_active?: boolean;
  sort_order?: number;
}

export type UpdateDuaCategoryPayload = Partial<Omit<CreateDuaCategoryPayload, "id">>;

export interface DeleteResult {
  deleted: true;
  id: string;
}

export interface DuasListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category_id?: string;
}

export interface DuasListResult {
  duas: Dua[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

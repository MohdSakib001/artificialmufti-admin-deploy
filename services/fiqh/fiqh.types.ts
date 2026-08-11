/** Semantic tone names from the app's design system (src/components/ui/text/text.tsx). */
export type FiqhTone = "error" | "warning" | "success" | "brand" | "secondary" | "default";

export interface FiqhCategory {
  id: string;
  label: string;
  /** Key into the app's icon registry (src/constants/icons.ts). */
  icon: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface FiqhRuling {
  id: string;
  label: string;
  tone: FiqhTone;
  description: string;
  is_active: boolean;
  sort_order: number;
}

export interface FiqhCard {
  id: string;
  category_id: string;
  ruling_id: string;
  question: string;
  answer: string;
  madhab: string | null;
  evidence: string | null;
  source: string | null;
  tags: string[];
  like_count: number;
  is_active: boolean;
  /** When the "new card" announcement went out. Null means it never has. */
  notified_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  category?: Pick<FiqhCategory, "id" | "label"> | null;
  ruling?: Pick<FiqhRuling, "id" | "label" | "tone"> | null;
}

export interface CreateFiqhCardPayload {
  category_id: string;
  ruling_id: string;
  question: string;
  answer: string;
  madhab?: string;
  evidence?: string;
  source?: string;
  tags?: string[];
  is_active?: boolean;
  sort_order?: number;
  notify?: boolean;
}

/** `notify` is absent by design — an edit never re-announces. */
export type UpdateFiqhCardPayload = Partial<Omit<CreateFiqhCardPayload, "notify">>;

/** A create response carries the reach of its announcement, when there was one. */
export type CreatedFiqhCard = FiqhCard & { notified?: { targeted: number } | null };

export interface CreateFiqhCategoryPayload {
  id: string;
  label: string;
  icon: string;
  is_active?: boolean;
  sort_order?: number;
}

export type UpdateFiqhCategoryPayload = Partial<Omit<CreateFiqhCategoryPayload, "id">>;

export interface DeleteResult {
  deleted: true;
  id: string;
}

export interface FiqhCardsListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category_id?: string;
  ruling_id?: string;
}

export interface FiqhCardsListResult {
  cards: FiqhCard[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

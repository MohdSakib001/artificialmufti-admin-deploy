export const FEEDBACK_RATINGS = [1, 2, 3, 4, 5] as const;
export type FeedbackRating = (typeof FEEDBACK_RATINGS)[number];

export interface Feedback {
  id: string;
  user_id: string;
  rating: number;
  /** null when the user rated without writing anything. */
  message: string | null;
  created_at: string;
}

export interface FeedbackListParams {
  page?: number;
  pageSize?: number;
  rating?: number;
}

export interface FeedbackListResult {
  feedback: Feedback[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

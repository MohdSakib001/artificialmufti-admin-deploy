export interface TasbeehSession {
  id: string;
  user_id: string;
  name: string;
  target: number;
  count: number;
  cycles: number;
  total_taps: number;
  created_at?: string;
}

export interface TasbeehSessionsListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  user_id?: string;
}

export interface TasbeehSessionsListResult {
  sessions: TasbeehSession[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CreateTasbeehSessionPayload {
  user_id: string;
  name: string;
  target: number;
  count?: number;
  cycles?: number;
  total_taps?: number;
}

export interface UpdateTasbeehSessionPayload {
  name?: string;
  target?: number;
  count?: number;
  cycles?: number;
  total_taps?: number;
}

export interface DeleteTasbeehSessionResult {
  deleted: true;
  id: string;
}

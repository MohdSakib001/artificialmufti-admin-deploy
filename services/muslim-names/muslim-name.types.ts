export type MuslimNameGender = "male" | "female";

export interface MuslimName {
  id: number;
  english_name: string;
  arabic_name: string;
  meaning: string;
  gender: MuslimNameGender;
  created_at: string;
}

export interface MuslimNamesListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  gender?: MuslimNameGender;
}

export interface MuslimNamesListResult {
  names: MuslimName[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CreateMuslimNamePayload {
  english_name: string;
  arabic_name: string;
  meaning: string;
  gender: MuslimNameGender;
}

export type UpdateMuslimNamePayload = Partial<CreateMuslimNamePayload>;

export interface DeleteMuslimNameResult {
  deleted: true;
  id: number;
}

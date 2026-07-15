export interface RecitationVerse {
  [key: string]: unknown;
}

export interface RecitationListItem {
  surah_number: number;
  surah_name: string;
  surah_english_name: string;
  audio_url: string;
  duration_sec: number;
}

export interface Recitation extends RecitationListItem {
  verses: RecitationVerse[] | null;
}

export interface RecitationsListParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface RecitationsListResult {
  recitations: RecitationListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CreateRecitationPayload {
  surah_number: number;
  surah_name: string;
  surah_english_name: string;
  audio_url: string;
  duration_sec: number;
  verses?: RecitationVerse[];
}

export interface UpdateRecitationPayload {
  surah_name?: string;
  surah_english_name?: string;
  audio_url?: string;
  duration_sec?: number;
  verses?: RecitationVerse[];
}

export interface DeleteRecitationResult {
  deleted: true;
  surah_number: number;
}

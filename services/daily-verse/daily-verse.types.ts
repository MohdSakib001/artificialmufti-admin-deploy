export interface DailyVerse {
  id: string;
  surah_number: number;
  verse_number: number;
  /** Equal to verse_number for a single ayah; greater for a passage (e.g. 94:5-6). */
  verse_end: number;
  surah_name: string;
  arabic: string;
  translation: string;
  transliteration: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CreateDailyVersePayload {
  surah_number: number;
  verse_number: number;
  verse_end?: number;
  surah_name: string;
  arabic: string;
  translation: string;
  transliteration: string;
  is_active?: boolean;
  sort_order?: number;
}

export type UpdateDailyVersePayload = Partial<CreateDailyVersePayload>;

export interface DeleteDailyVerseResult {
  deleted: true;
  id: string;
}

export interface DailyVerseScheduleEntry {
  active_on: string;
  notified_at: string | null;
  verse: Pick<DailyVerse, "id" | "surah_number" | "verse_number" | "verse_end" | "surah_name"> | null;
}

export interface DailyVerseScheduleListParams {
  page?: number;
  pageSize?: number;
}

export interface DailyVerseScheduleListResult {
  schedule: DailyVerseScheduleEntry[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

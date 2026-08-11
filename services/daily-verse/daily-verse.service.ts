import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  CreateDailyVersePayload,
  DailyVerse,
  DailyVerseScheduleListParams,
  DailyVerseScheduleListResult,
  DeleteDailyVerseResult,
  UpdateDailyVersePayload,
} from "./daily-verse.types";

const DAILY_VERSE_BASE_URL = "/admin/daily-verse";

export class DailyVerseService {
  /** Unpaginated: the pool is ~50 rows of reference data, so the API returns a bare array. */
  static listVerses(): Promise<ApiResponse<DailyVerse[]>> {
    return Http.get<DailyVerse[]>(`${DAILY_VERSE_BASE_URL}/verses`);
  }

  static getVerse(id: string): Promise<ApiResponse<DailyVerse>> {
    return Http.get<DailyVerse>(`${DAILY_VERSE_BASE_URL}/verses/${encodeURIComponent(id)}`);
  }

  static createVerse(payload: CreateDailyVersePayload): Promise<ApiResponse<DailyVerse>> {
    return Http.post<CreateDailyVersePayload, DailyVerse>(`${DAILY_VERSE_BASE_URL}/verses`, payload);
  }

  static updateVerse(id: string, payload: UpdateDailyVersePayload): Promise<ApiResponse<DailyVerse>> {
    return Http.patch<UpdateDailyVersePayload, DailyVerse>(
      `${DAILY_VERSE_BASE_URL}/verses/${encodeURIComponent(id)}`,
      payload
    );
  }

  static deleteVerse(id: string): Promise<ApiResponse<DeleteDailyVerseResult>> {
    return Http.delete<DeleteDailyVerseResult>(`${DAILY_VERSE_BASE_URL}/verses/${encodeURIComponent(id)}`);
  }

  /**
   * Read-only by design — the API exposes no write route for the schedule. The
   * rotation picks the least-recently-used verse by reading this history, so
   * pinning dates here would fight the picker rather than steer it.
   */
  static listSchedule(params: DailyVerseScheduleListParams): Promise<ApiResponse<DailyVerseScheduleListResult>> {
    return Http.get<DailyVerseScheduleListResult>(`${DAILY_VERSE_BASE_URL}/schedule`, { params });
  }
}

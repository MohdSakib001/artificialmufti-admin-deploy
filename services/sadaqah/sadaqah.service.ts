import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  ReminderSlot,
  SadaqahEntriesListParams,
  SadaqahEntriesListResult,
  SadaqahReminder,
  SadaqahReminders,
  UpdateSadaqahReminderPayload,
} from "./sadaqah.types";

const SADAQAH_BASE_URL = "/admin/sadaqah";

export class SadaqahService {
  /**
   * Read-only by design — the API exposes no write route for entries. A sadaqah
   * log is a record of someone's charity, and an admin editing it would rewrite a
   * personal spiritual record with no way for its owner to notice.
   */
  static listEntries(params: SadaqahEntriesListParams): Promise<ApiResponse<SadaqahEntriesListResult>> {
    return Http.get<SadaqahEntriesListResult>(`${SADAQAH_BASE_URL}/entries`, { params });
  }

  static getReminders(): Promise<ApiResponse<SadaqahReminders>> {
    return Http.get<SadaqahReminders>(`${SADAQAH_BASE_URL}/reminders`);
  }

  /** Addressed by (slot, position) — the same way the cron picks today's template. */
  static updateReminder(
    slot: ReminderSlot,
    rotationIndex: number,
    payload: UpdateSadaqahReminderPayload
  ): Promise<ApiResponse<SadaqahReminder>> {
    return Http.put<UpdateSadaqahReminderPayload, SadaqahReminder>(
      `${SADAQAH_BASE_URL}/reminders/${slot}/${rotationIndex}`,
      payload
    );
  }
}

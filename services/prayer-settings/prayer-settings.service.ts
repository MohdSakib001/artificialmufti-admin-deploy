import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  AdminPrayerSettings,
  UpdatePrayerSettingsPayload,
} from "./prayer-settings.types";

const BASE_URL = "/admin/user-prayer-settings";

export class PrayerSettingsService {
  static getByUserId(
    userId: string,
  ): Promise<ApiResponse<AdminPrayerSettings>> {
    return Http.get<AdminPrayerSettings>(
      `${BASE_URL}/${encodeURIComponent(userId)}`,
    );
  }

  static update(
    userId: string,
    payload: UpdatePrayerSettingsPayload,
  ): Promise<ApiResponse<AdminPrayerSettings>> {
    return Http.patch<UpdatePrayerSettingsPayload, AdminPrayerSettings>(
      `${BASE_URL}/${encodeURIComponent(userId)}`,
      payload,
    );
  }
}

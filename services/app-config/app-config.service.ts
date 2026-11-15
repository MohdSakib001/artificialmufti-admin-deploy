import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import { AppConfigMap, TalkToMuftiConfig, UpdateConfigPayload, UpdateConfigResult } from "./app-config.types";

const APP_CONFIG_BASE_URL = "/admin/config";

export class AppConfigService {
  /** The whole config bag. Keys absent from the store simply won't be present. */
  static getAll(): Promise<ApiResponse<AppConfigMap>> {
    return Http.get<AppConfigMap>(APP_CONFIG_BASE_URL);
  }

  /** Upserts a single key. The backend audit-logs every write. */
  static setConfig(key: string, value: unknown): Promise<ApiResponse<UpdateConfigResult>> {
    return Http.patch<UpdateConfigPayload, UpdateConfigResult>(
      `${APP_CONFIG_BASE_URL}/${encodeURIComponent(key)}`,
      { value }
    );
  }

  static getTalkToMufti(): Promise<ApiResponse<TalkToMuftiConfig>> {
    return Http.get<TalkToMuftiConfig>(`${APP_CONFIG_BASE_URL}/talk-to-mufti`);
  }

  static setTalkToMufti(config: TalkToMuftiConfig): Promise<ApiResponse<TalkToMuftiConfig>> {
    return Http.put<TalkToMuftiConfig, TalkToMuftiConfig>(`${APP_CONFIG_BASE_URL}/talk-to-mufti`, config);
  }
}

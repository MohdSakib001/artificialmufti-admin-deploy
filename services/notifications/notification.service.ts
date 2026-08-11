import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  CreateNotificationTemplatePayload,
  DeleteNotificationTemplateResult,
  NotificationTemplate,
  NotificationTemplatesListParams,
  NotificationTemplatesListResult,
  SendNotificationPayload,
  SendNotificationResult,
  UpdateNotificationTemplatePayload,
} from "./notification.types";

const NOTIFICATIONS_BASE_URL = "/admin/notifications";
const POOL_BASE_URL = `${NOTIFICATIONS_BASE_URL}/pool`;

export class NotificationService {
  static listTemplates(
    params: NotificationTemplatesListParams
  ): Promise<ApiResponse<NotificationTemplatesListResult>> {
    return Http.get<NotificationTemplatesListResult>(POOL_BASE_URL, { params });
  }

  static getTemplate(id: string): Promise<ApiResponse<NotificationTemplate>> {
    return Http.get<NotificationTemplate>(`${POOL_BASE_URL}/${encodeURIComponent(id)}`);
  }

  static createTemplate(
    payload: CreateNotificationTemplatePayload
  ): Promise<ApiResponse<NotificationTemplate>> {
    return Http.post<CreateNotificationTemplatePayload, NotificationTemplate>(POOL_BASE_URL, payload);
  }

  static updateTemplate(
    id: string,
    payload: UpdateNotificationTemplatePayload
  ): Promise<ApiResponse<NotificationTemplate>> {
    return Http.patch<UpdateNotificationTemplatePayload, NotificationTemplate>(
      `${POOL_BASE_URL}/${encodeURIComponent(id)}`,
      payload
    );
  }

  static deleteTemplate(id: string): Promise<ApiResponse<DeleteNotificationTemplateResult>> {
    return Http.delete<DeleteNotificationTemplateResult>(`${POOL_BASE_URL}/${encodeURIComponent(id)}`);
  }

  static sendPushNotification(
    payload: SendNotificationPayload
  ): Promise<ApiResponse<SendNotificationResult>> {
    return Http.post<SendNotificationPayload, SendNotificationResult>(
      `${NOTIFICATIONS_BASE_URL}/send`,
      payload
    );
  }
}

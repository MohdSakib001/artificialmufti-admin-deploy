"use client";

import { useCallback, useState } from "react";
import { NotificationService } from "@/services/notifications/notification.service";
import { SendNotificationPayload, SendNotificationResult } from "@/services/notifications/notification.types";

interface SendNotificationState {
  isLoading: boolean;
  result: SendNotificationResult | null;
  error: string | null;
}

export function useSendNotification() {
  const [state, setState] = useState<SendNotificationState>({
    isLoading: false,
    result: null,
    error: null,
  });

  const sendNotification = useCallback(async (payload: SendNotificationPayload) => {
    setState({ isLoading: true, result: null, error: null });

    const response = await NotificationService.sendPushNotification(payload);

    if (response.success && response.data) {
      setState({ isLoading: false, result: response.data, error: null });
    } else {
      setState({ isLoading: false, result: null, error: response.error ?? "Failed to send notification" });
    }

    return response;
  }, []);

  const reset = useCallback(() => {
    setState({ isLoading: false, result: null, error: null });
  }, []);

  return { ...state, sendNotification, reset };
}

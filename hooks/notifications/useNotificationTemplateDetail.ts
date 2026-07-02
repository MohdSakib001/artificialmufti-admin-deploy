"use client";

import { useEffect, useState } from "react";
import { NotificationService } from "@/services/notifications/notification.service";
import { NotificationTemplate } from "@/services/notifications/notification.types";

export function useNotificationTemplateDetail(id: string | null) {
  const [detail, setDetail] = useState<NotificationTemplate | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setDetail(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    NotificationService.getTemplate(id).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setDetail(response.data);
      } else {
        setDetail(null);
        setError(response.error ?? "Failed to load notification");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return { detail, isLoading, error };
}

"use client";

import { useCallback, useState } from "react";
import { NotificationService } from "@/services/notifications/notification.service";

export function useDeleteNotificationTemplate() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteTemplate = useCallback(async (id: string) => {
    setIsDeleting(true);
    const response = await NotificationService.deleteTemplate(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteTemplate };
}

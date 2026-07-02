"use client";

import { useCallback, useState } from "react";
import { MessageService } from "@/services/chat/message.service";

export function useDeleteMessage() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteMessage = useCallback(async (id: string) => {
    setIsDeleting(true);
    const response = await MessageService.deleteMessage(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteMessage };
}

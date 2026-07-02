"use client";

import { useCallback, useState } from "react";
import { ConversationService } from "@/services/chat/conversation.service";

export function useDeleteConversation() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteConversation = useCallback(async (id: string) => {
    setIsDeleting(true);
    const response = await ConversationService.deleteConversation(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteConversation };
}

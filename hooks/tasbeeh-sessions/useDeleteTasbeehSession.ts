"use client";

import { useCallback, useState } from "react";
import { TasbeehSessionService } from "@/services/tasbeeh-sessions/tasbeeh-session.service";

export function useDeleteTasbeehSession() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteSession = useCallback(async (id: string) => {
    setIsDeleting(true);
    const response = await TasbeehSessionService.deleteSession(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteSession };
}

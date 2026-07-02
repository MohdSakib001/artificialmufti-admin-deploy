"use client";

import { useCallback, useState } from "react";
import { RecitationService } from "@/services/recitations/recitation.service";

export function useDeleteRecitation() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteRecitation = useCallback(async (surahNumber: number) => {
    setIsDeleting(true);
    const response = await RecitationService.deleteRecitation(surahNumber);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteRecitation };
}

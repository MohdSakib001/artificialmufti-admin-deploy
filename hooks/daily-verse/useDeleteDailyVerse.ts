"use client";

import { useCallback, useState } from "react";
import { DailyVerseService } from "@/services/daily-verse/daily-verse.service";

export function useDeleteDailyVerse() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteVerse = useCallback(async (id: string) => {
    setIsDeleting(true);
    const response = await DailyVerseService.deleteVerse(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteVerse };
}

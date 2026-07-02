"use client";

import { useCallback, useState } from "react";
import { MuslimNameService } from "@/services/muslim-names/muslim-name.service";

export function useDeleteMuslimName() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteName = useCallback(async (id: number) => {
    setIsDeleting(true);
    const response = await MuslimNameService.deleteName(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteName };
}

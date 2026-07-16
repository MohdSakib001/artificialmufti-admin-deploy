"use client";

import { useCallback, useState } from "react";
import { ZakaatService } from "@/services/zakaat/zakaat.service";

export function useDeleteZakaatCategory() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteCategory = useCallback(async (id: string) => {
    setIsDeleting(true);
    const response = await ZakaatService.deleteCategory(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteCategory };
}

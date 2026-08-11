"use client";

import { useCallback, useState } from "react";
import { DuaService } from "@/services/duas/dua.service";

export function useDeleteDuaCategory() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteCategory = useCallback(async (id: string) => {
    setIsDeleting(true);
    const response = await DuaService.deleteCategory(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteCategory };
}

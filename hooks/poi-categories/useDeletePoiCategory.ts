"use client";

import { useCallback, useState } from "react";
import { PoiCategoryService } from "@/services/poi-categories/poi-category.service";

export function useDeletePoiCategory() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteCategory = useCallback(async (id: string) => {
    setIsDeleting(true);
    const response = await PoiCategoryService.deleteCategory(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteCategory };
}

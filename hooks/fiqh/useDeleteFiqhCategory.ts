"use client";

import { useCallback, useState } from "react";
import { FiqhService } from "@/services/fiqh/fiqh.service";

export function useDeleteFiqhCategory() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteCategory = useCallback(async (id: string) => {
    setIsDeleting(true);
    const response = await FiqhService.deleteCategory(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteCategory };
}

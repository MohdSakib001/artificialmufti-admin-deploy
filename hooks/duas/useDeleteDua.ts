"use client";

import { useCallback, useState } from "react";
import { DuaService } from "@/services/duas/dua.service";

export function useDeleteDua() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteDua = useCallback(async (id: string) => {
    setIsDeleting(true);
    const response = await DuaService.deleteDua(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteDua };
}

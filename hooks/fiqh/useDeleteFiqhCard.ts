"use client";

import { useCallback, useState } from "react";
import { FiqhService } from "@/services/fiqh/fiqh.service";

export function useDeleteFiqhCard() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteCard = useCallback(async (id: string) => {
    setIsDeleting(true);
    const response = await FiqhService.deleteCard(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteCard };
}

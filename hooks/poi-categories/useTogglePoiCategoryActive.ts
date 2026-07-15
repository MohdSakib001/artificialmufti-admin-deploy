"use client";

import { useCallback, useState } from "react";
import { PoiCategoryService } from "@/services/poi-categories/poi-category.service";

export function useTogglePoiCategoryActive() {
  const [isToggling, setIsToggling] = useState(false);

  const setActive = useCallback(async (id: string, active: boolean) => {
    setIsToggling(true);
    const response = await PoiCategoryService.updateCategory(id, { is_active: active });
    setIsToggling(false);
    return response;
  }, []);

  return { isToggling, setActive };
}

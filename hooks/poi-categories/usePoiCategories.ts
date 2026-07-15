"use client";

import { useCallback, useEffect, useState } from "react";
import { PoiCategoryService } from "@/services/poi-categories/poi-category.service";
import { PoiCategory } from "@/services/poi-categories/poi-category.types";

export function usePoiCategories() {
  const [categories, setCategories] = useState<PoiCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    PoiCategoryService.listCategories().then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setCategories(response.data);
      } else {
        setCategories([]);
        setError(response.error ?? "Failed to load POI categories");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  // Mutations merge the server's response directly into local state instead of
  // triggering a full reload() — refetching right after a write can race the write
  // itself (e.g. a lagging read replica/cache) and momentarily show stale data.
  const addCategory = useCallback((created: PoiCategory) => {
    setCategories((current) => [...current, created]);
  }, []);

  const replaceCategory = useCallback((updated: PoiCategory) => {
    setCategories((current) => current.map((c) => (c.id === updated.id ? updated : c)));
  }, []);

  const removeCategory = useCallback((id: string) => {
    setCategories((current) => current.filter((c) => c.id !== id));
  }, []);

  return {
    categories,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
    addCategory,
    replaceCategory,
    removeCategory,
  };
}

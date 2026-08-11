"use client";

import { useCallback, useEffect, useState } from "react";
import { ZakaatService } from "@/services/zakaat/zakaat.service";
import { ZakaatCategory } from "@/services/zakaat/zakaat.types";

export function useZakaatCategories() {
  const [categories, setCategories] = useState<ZakaatCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    ZakaatService.listCategories().then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setCategories(response.data);
      } else {
        setCategories([]);
        setError(response.error ?? "Failed to load zakaat categories");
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
  const addCategory = useCallback((created: ZakaatCategory) => {
    setCategories((current) => [...current, created]);
  }, []);

  const replaceCategory = useCallback((updated: ZakaatCategory) => {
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

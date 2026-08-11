"use client";

import { useCallback, useEffect, useState } from "react";
import { DuaService } from "@/services/duas/dua.service";
import { DuaCategory } from "@/services/duas/dua.types";

export function useDuaCategories() {
  const [categories, setCategories] = useState<DuaCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    DuaService.listCategories().then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setCategories(response.data);
      } else {
        setCategories([]);
        setError(response.error ?? "Failed to load dua categories");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const addCategory = useCallback((created: DuaCategory) => {
    setCategories((current) => [...current, created]);
  }, []);

  const replaceCategory = useCallback((updated: DuaCategory) => {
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

"use client";

import { useEffect, useState } from "react";
import { LanguagesService } from "@/services/languages/languages.service";
import { AppLanguage, CreateLanguagePayload } from "@/services/languages/languages.types";

/**
 * CRUD over app_languages.
 *
 * Each write patches the list from the row the API returns instead of re-fetching:
 * GET /admin/languages goes through the global 30s Redis cache, so a refetch right
 * after a write hands back the pre-write row and undoes the change on screen.
 */
export function useLanguages() {
  const [languages, setLanguages] = useState<AppLanguage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await LanguagesService.list();
      if (cancelled) return;
      if (res.success && res.data) setLanguages(res.data);
      else setError(res.error ?? "Couldn't load languages.");
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const create = async (payload: CreateLanguagePayload) => {
    const res = await LanguagesService.create(payload);
    if (!res.success || !res.data) {
      setError(res.error ?? "Couldn't add that language.");
      return false;
    }
    setLanguages((prev) => [...prev, res.data!]);
    return true;
  };

  const toggle = async (code: string, next: boolean) => {
    const res = await LanguagesService.update(code, { is_active: next });
    if (!res.success || !res.data) {
      setError(res.error ?? "Couldn't update that language.");
      return false;
    }
    setLanguages((prev) => prev.map((l) => (l.code === code ? res.data! : l)));
    return true;
  };

  const remove = async (code: string) => {
    const res = await LanguagesService.remove(code);
    if (!res.success) {
      setError(res.error ?? "Couldn't remove that language.");
      return false;
    }
    setLanguages((prev) => prev.filter((l) => l.code !== code));
    return true;
  };

  return { languages, loading, error, clearError: () => setError(null), create, toggle, remove };
}

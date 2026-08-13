"use client";

import { useEffect, useState } from "react";
import { LanguagesService } from "@/services/languages/languages.service";
import { AppLanguage } from "@/services/languages/languages.types";

/**
 * The active languages, in display order — read-only.
 *
 * app_languages is the SSOT for which locales exist and which are switched on, so
 * anything rendering a field per language asks here rather than hardcoding a list
 * that would drift the moment someone toggles one in Settings.
 */
export function useActiveLanguages() {
  const [languages, setLanguages] = useState<AppLanguage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await LanguagesService.list();
      if (cancelled) return;
      if (res.success && res.data) setLanguages(res.data.filter((l) => l.is_active));
      setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { languages, codes: languages.map((l) => l.code), isLoading };
}

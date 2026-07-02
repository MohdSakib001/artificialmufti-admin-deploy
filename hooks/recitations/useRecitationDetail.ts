"use client";

import { useEffect, useState } from "react";
import { RecitationService } from "@/services/recitations/recitation.service";
import { Recitation } from "@/services/recitations/recitation.types";

export function useRecitationDetail(surahNumber: number | null) {
  const [detail, setDetail] = useState<Recitation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (surahNumber === null) {
      setDetail(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    RecitationService.getRecitation(surahNumber).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setDetail(response.data);
      } else {
        setDetail(null);
        setError(response.error ?? "Failed to load recitation");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [surahNumber]);

  return { detail, isLoading, error };
}

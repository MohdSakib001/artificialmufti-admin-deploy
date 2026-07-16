"use client";

import { useEffect, useState } from "react";
import { FiqhService } from "@/services/fiqh/fiqh.service";
import { FiqhRuling } from "@/services/fiqh/fiqh.types";

/** Read-only: there is no write route for rulings, so no mutators here. */
export function useFiqhRulings() {
  const [rulings, setRulings] = useState<FiqhRuling[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    FiqhService.listRulings().then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setRulings(response.data);
      } else {
        setRulings([]);
        setError(response.error ?? "Failed to load fiqh rulings");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return { rulings, isLoading, error };
}

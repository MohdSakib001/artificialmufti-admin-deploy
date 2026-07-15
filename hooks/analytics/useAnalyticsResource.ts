"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiResponse } from "@/lib/http-client/types";

export interface AnalyticsResource<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}

/**
 * Shared fetch-on-params helper for every analytics section. Mirrors the
 * loading/error/cancel pattern used across the app's list hooks; `deps` should
 * be the primitive query values (start/end/bucket) so the fetch re-runs when the
 * global date range changes.
 */
export function useAnalyticsResource<T>(
  fetcher: () => Promise<ApiResponse<T>>,
  deps: ReadonlyArray<unknown>
): AnalyticsResource<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetcher().then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setData(response.data);
      } else {
        setData(null);
        setError(response.error ?? "Failed to load analytics");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
    // fetcher is recreated each render; `deps` are the real inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadToken]);

  return { data, isLoading, error, reload: useCallback(() => setReloadToken((t) => t + 1), []) };
}

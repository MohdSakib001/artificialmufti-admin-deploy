"use client";

import { useEffect, useState } from "react";
import { UserService } from "@/services/users/user.service";
import { AdminUserDetail } from "@/services/users/user.types";

export function useUserDetail(userId: string | null) {
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setDetail(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    UserService.getUserDetail(userId).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setDetail(response.data);
      } else {
        setDetail(null);
        setError(response.error ?? "Failed to load user");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  return { detail, isLoading, error };
}

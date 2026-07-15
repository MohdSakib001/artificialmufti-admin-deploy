"use client";

import { useEffect, useState } from "react";
import { BlogService } from "@/services/blogs/blog.service";
import { Blog } from "@/services/blogs/blog.types";

export function useBlogDetail(slug: string | null) {
  const [detail, setDetail] = useState<Blog | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (slug === null) {
      setDetail(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    BlogService.getBlog(slug).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setDetail(response.data);
      } else {
        setDetail(null);
        setError(response.error ?? "Failed to load blog");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  return { detail, isLoading, error };
}

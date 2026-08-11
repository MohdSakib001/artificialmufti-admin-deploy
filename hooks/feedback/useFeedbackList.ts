"use client";

import { useEffect, useState } from "react";
import { FeedbackService } from "@/services/feedback/feedback.service";
import { Feedback } from "@/services/feedback/feedback.types";

const PAGE_SIZE = 20;

export function useFeedbackList() {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [rating, setRating] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // No debounce alongside this, unlike useSadaqahEntries: the only filter here is
  // a five-value select, so there is no typing to wait out.
  useEffect(() => {
    setPage(1);
  }, [rating]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    FeedbackService.listFeedback({
      page,
      pageSize: PAGE_SIZE,
      rating: rating ? Number(rating) : undefined,
    }).then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setFeedback(response.data.feedback);
        setTotal(response.data.total);
        setTotalPages(response.data.totalPages);
      } else {
        setFeedback([]);
        setError(response.error ?? "Failed to load feedback");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [page, rating]);

  return {
    feedback,
    total,
    totalPages,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    rating,
    setRating,
    isLoading,
    error,
  };
}

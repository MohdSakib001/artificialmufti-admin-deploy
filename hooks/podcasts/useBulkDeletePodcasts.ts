"use client";

import { useCallback, useState } from "react";
import { PodcastService } from "@/services/podcasts/podcast.service";

export function useBulkDeletePodcasts() {
  const [isDeleting, setIsDeleting] = useState(false);

  const bulkDeletePodcasts = useCallback(async (ids: string[]) => {
    setIsDeleting(true);
    const response = await PodcastService.bulkDeletePodcasts(ids);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, bulkDeletePodcasts };
}

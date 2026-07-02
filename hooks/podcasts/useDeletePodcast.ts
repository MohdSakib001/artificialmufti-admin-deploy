"use client";

import { useCallback, useState } from "react";
import { PodcastService } from "@/services/podcasts/podcast.service";

export function useDeletePodcast() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deletePodcast = useCallback(async (id: string) => {
    setIsDeleting(true);
    const response = await PodcastService.deletePodcast(id);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deletePodcast };
}

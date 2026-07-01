import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  CreatePodcastPayload,
  DeletePodcastResult,
  Podcast,
  PodcastsListParams,
  PodcastsListResult,
  UpdatePodcastPayload,
} from "./podcast.types";

const PODCASTS_BASE_URL = "/admin/podcasts";

export class PodcastService {
  static listPodcasts(params: PodcastsListParams): Promise<ApiResponse<PodcastsListResult>> {
    return Http.get<PodcastsListResult>(PODCASTS_BASE_URL, { params });
  }

  static getPodcast(id: string): Promise<ApiResponse<Podcast>> {
    return Http.get<Podcast>(`${PODCASTS_BASE_URL}/${encodeURIComponent(id)}`);
  }

  static createPodcast(payload: CreatePodcastPayload): Promise<ApiResponse<Podcast>> {
    return Http.post<CreatePodcastPayload, Podcast>(PODCASTS_BASE_URL, payload);
  }

  static updatePodcast(id: string, payload: UpdatePodcastPayload): Promise<ApiResponse<Podcast>> {
    return Http.patch<UpdatePodcastPayload, Podcast>(`${PODCASTS_BASE_URL}/${encodeURIComponent(id)}`, payload);
  }

  static deletePodcast(id: string): Promise<ApiResponse<DeletePodcastResult>> {
    return Http.delete<DeletePodcastResult>(`${PODCASTS_BASE_URL}/${encodeURIComponent(id)}`);
  }
}

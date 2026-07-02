import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  BulkDeletePodcastsResult,
  CreatePodcastPayload,
  DeletePodcastResult,
  Podcast,
  PodcastIndexFeed,
  PodcastIndexSearchResult,
  PodcastsListParams,
  PodcastsListResult,
  SyncPodcastIndexPayload,
  SyncPodcastIndexResult,
  UpdatePodcastPayload,
} from "./podcast.types";

const PODCASTS_BASE_URL = "/admin/podcasts";
const PODCAST_INDEX_BASE_URL = `${PODCASTS_BASE_URL}/podcast-index`;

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

  static bulkDeletePodcasts(ids: string[]): Promise<ApiResponse<BulkDeletePodcastsResult>> {
    return Http.delete<BulkDeletePodcastsResult>(`${PODCASTS_BASE_URL}/bulk`, { ids });
  }

  static searchPodcastIndex(term: string, max?: number): Promise<ApiResponse<PodcastIndexSearchResult>> {
    return Http.get<PodcastIndexSearchResult>(`${PODCAST_INDEX_BASE_URL}/search`, { params: { term, max } });
  }

  static resolvePodcastIndexFeed(url: string): Promise<ApiResponse<PodcastIndexFeed>> {
    return Http.get<PodcastIndexFeed>(`${PODCAST_INDEX_BASE_URL}/resolve`, { params: { url } });
  }

  static syncPodcastIndexFeed(payload: SyncPodcastIndexPayload): Promise<ApiResponse<SyncPodcastIndexResult>> {
    return Http.post<SyncPodcastIndexPayload, SyncPodcastIndexResult>(`${PODCAST_INDEX_BASE_URL}/sync`, payload);
  }
}

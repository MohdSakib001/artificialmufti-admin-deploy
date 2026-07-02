export interface Podcast {
  id: string;
  title: string;
  description: string;
  duration: number;
  audio_url: string;
  image?: string;
  narrator: string;
  category: string;
  tags: string[];
  listens: number;
  published_at: string;
  archive: boolean;
}

export interface PodcastsListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
}

export interface PodcastsListResult {
  podcasts: Podcast[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CreatePodcastPayload {
  title: string;
  description: string;
  duration: number;
  audio_url: string;
  image?: string;
  narrator: string;
  category: string;
  tags: string[];
  listens?: number;
  published_at?: string;
  archive?: boolean;
}

export type UpdatePodcastPayload = Partial<CreatePodcastPayload>;

export interface DeletePodcastResult {
  deleted: true;
  id: string;
}

export interface BulkDeletePodcastsResult {
  deleted: string[];
  notFound: string[];
}

export interface PodcastIndexFeed {
  id: number;
  title: string;
  url: string;
  description?: string;
  author?: string;
  image?: string;
  language?: string;
  episodeCount?: number;
  categories?: Record<string, string> | null;
}

export interface PodcastIndexSearchResult {
  feeds: PodcastIndexFeed[];
  count: number;
  query: string;
}

export interface SyncPodcastIndexPayload {
  feedId?: number;
  feedUrl?: string;
  category: string;
  max?: number;
  archive?: boolean;
  titleBlocklist?: string[];
}

export interface SyncedPodcastIndexEpisode {
  title: string;
  audio_url: string;
}

export interface SkippedPodcastIndexEpisode extends SyncedPodcastIndexEpisode {
  reason?: string;
}

export interface SyncPodcastIndexResult {
  upsertedCount: number;
  skippedCount: number;
  upserted: SyncedPodcastIndexEpisode[];
  skipped: SkippedPodcastIndexEpisode[];
}

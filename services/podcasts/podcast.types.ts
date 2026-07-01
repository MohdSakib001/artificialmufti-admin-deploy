export interface Podcast {
  id: string;
  title: string;
  description: string;
  duration: number;
  audio_url: string;
  narrator: string;
  category: string;
  tags: string[];
  listens: number;
  published_at: string;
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
  narrator: string;
  category: string;
  tags: string[];
  listens?: number;
  published_at?: string;
}

export type UpdatePodcastPayload = Partial<CreatePodcastPayload>;

export interface DeletePodcastResult {
  deleted: true;
  id: string;
}

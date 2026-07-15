export interface FaqItem {
  question: string;
  answer: string;
}

export interface CoverImage {
  src: string;
  alt: string;
  caption: string;
}

export interface BlogImage {
  src: string;
  alt: string;
}

export type BlogStatus = "draft" | "published";

export interface BlogListItem {
  slug: string;
  title: string;
  category: string;
  status: BlogStatus;
  featured: boolean;
  word_count: number;
  published_at: string | null;
  ai_generated: boolean;
}

// Full row returned by GET /admin/blogs/:slug (select('*')) — list endpoint only returns BlogListItem's fields.
export interface Blog extends BlogListItem {
  excerpt: string;
  content: string;
  cover_image: CoverImage | null;
  images: BlogImage[];
  tags: string[];
  cluster: string;
  is_pillar: boolean;
  author_name: string;
  author_slug: string;
  author_image_url: string;
  author_bio: string;
  seo_meta_title: string;
  seo_meta_description: string;
  canonical_url: string;
  focus_keyword: string;
  secondary_keywords: string[];
  og_image_url: string;
  twitter_image_url: string;
  faq: FaqItem[];
  related_slugs: string[];
  updated_at: string;
  read_time: string;
  ai_model: string | null;
  ai_prompt: Record<string, unknown>;
}

export interface BlogsListParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface BlogsListResult {
  blogs: BlogListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CreateBlogPayload {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  slug?: string;
  cluster?: string;
  is_pillar?: boolean;
  featured?: boolean;
  focus_keyword?: string;
  secondary_keywords?: string[];
  seo_meta_title?: string;
  seo_meta_description?: string;
  faq?: FaqItem[];
  status?: BlogStatus;
}

export type UpdateBlogPayload = Partial<CreateBlogPayload>;

export interface PublishBlogResult {
  slug: string;
  title: string;
  status: BlogStatus;
  published_at: string | null;
}

export interface DeleteBlogResult {
  deleted: true;
  slug: string;
}

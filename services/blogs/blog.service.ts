import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  Blog,
  BlogsListParams,
  BlogsListResult,
  CreateBlogPayload,
  DeleteBlogResult,
  PublishBlogResult,
  UpdateBlogPayload,
} from "./blog.types";

const BLOGS_BASE_URL = "/admin/blogs";

export class BlogService {
  static listBlogs(params: BlogsListParams): Promise<ApiResponse<BlogsListResult>> {
    return Http.get<BlogsListResult>(BLOGS_BASE_URL, { params });
  }

  static getBlog(slug: string): Promise<ApiResponse<Blog>> {
    return Http.get<Blog>(`${BLOGS_BASE_URL}/${encodeURIComponent(slug)}`);
  }

  static createBlog(payload: CreateBlogPayload): Promise<ApiResponse<Blog>> {
    return Http.post<CreateBlogPayload, Blog>(BLOGS_BASE_URL, payload);
  }

  static updateBlog(slug: string, payload: UpdateBlogPayload): Promise<ApiResponse<Blog>> {
    return Http.patch<UpdateBlogPayload, Blog>(`${BLOGS_BASE_URL}/${encodeURIComponent(slug)}`, payload);
  }

  static publishBlog(slug: string): Promise<ApiResponse<PublishBlogResult>> {
    return Http.patch<Record<string, never>, PublishBlogResult>(
      `${BLOGS_BASE_URL}/${encodeURIComponent(slug)}/publish`,
      {}
    );
  }

  static unpublishBlog(slug: string): Promise<ApiResponse<PublishBlogResult>> {
    return Http.patch<Record<string, never>, PublishBlogResult>(
      `${BLOGS_BASE_URL}/${encodeURIComponent(slug)}/unpublish`,
      {}
    );
  }

  static deleteBlog(slug: string): Promise<ApiResponse<DeleteBlogResult>> {
    return Http.delete<DeleteBlogResult>(`${BLOGS_BASE_URL}/${encodeURIComponent(slug)}`);
  }
}

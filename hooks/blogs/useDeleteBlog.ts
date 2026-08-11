"use client";

import { useCallback, useState } from "react";
import { BlogService } from "@/services/blogs/blog.service";

export function useDeleteBlog() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteBlog = useCallback(async (slug: string) => {
    setIsDeleting(true);
    const response = await BlogService.deleteBlog(slug);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteBlog };
}

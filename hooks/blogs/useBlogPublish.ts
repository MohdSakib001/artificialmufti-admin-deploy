"use client";

import { useCallback, useState } from "react";
import { BlogService } from "@/services/blogs/blog.service";

export function useBlogPublish() {
  const [isToggling, setIsToggling] = useState(false);

  const setPublished = useCallback(async (slug: string, publish: boolean) => {
    setIsToggling(true);
    const response = publish ? await BlogService.publishBlog(slug) : await BlogService.unpublishBlog(slug);
    setIsToggling(false);
    return response;
  }, []);

  return { isToggling, setPublished };
}

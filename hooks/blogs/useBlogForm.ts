"use client";

import { FormEvent, useEffect, useState } from "react";
import { BlogService } from "@/services/blogs/blog.service";
import { Blog, BlogStatus, CreateBlogPayload, FaqItem } from "@/services/blogs/blog.types";
import { KeyValuePair } from "@/components/ui/KeyValueInput";
import { arrayToTagsText, tagsToArray } from "@/utils/format/tags";

interface FieldErrors {
  title?: string;
  excerpt?: string;
  content?: string;
  category?: string;
  tags?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UseBlogFormOptions {
  blog: Blog | null;
  onSaved: (blog: Blog) => void;
}

function faqToPairs(faq: FaqItem[] | undefined): KeyValuePair[] {
  return (faq ?? []).map((item) => ({ key: item.question, value: item.answer }));
}

function pairsToFaq(pairs: KeyValuePair[]): FaqItem[] {
  return pairs
    .filter((pair) => pair.key.trim() || pair.value.trim())
    .map((pair) => ({ question: pair.key.trim(), answer: pair.value.trim() }));
}

export function useBlogForm({ blog, onSaved }: UseBlogFormOptions) {
  const [title, setTitle] = useState(blog?.title ?? "");
  const [slug, setSlug] = useState(blog?.slug ?? "");
  const [excerpt, setExcerpt] = useState(blog?.excerpt ?? "");
  const [content, setContent] = useState(blog?.content ?? "");
  const [category, setCategory] = useState(blog?.category ?? "");
  const [tagsText, setTagsText] = useState(arrayToTagsText(blog?.tags));
  const [cluster, setCluster] = useState(blog?.cluster ?? "");
  const [isPillar, setIsPillar] = useState(blog?.is_pillar ?? false);
  const [featured, setFeatured] = useState(blog?.featured ?? false);
  const [focusKeyword, setFocusKeyword] = useState(blog?.focus_keyword ?? "");
  const [secondaryKeywordsText, setSecondaryKeywordsText] = useState(arrayToTagsText(blog?.secondary_keywords));
  const [seoMetaTitle, setSeoMetaTitle] = useState(blog?.seo_meta_title ?? "");
  const [seoMetaDescription, setSeoMetaDescription] = useState(blog?.seo_meta_description ?? "");
  const [faqPairs, setFaqPairs] = useState<KeyValuePair[]>(faqToPairs(blog?.faq));
  const [status, setStatus] = useState<BlogStatus>(blog?.status ?? "draft");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTitle(blog?.title ?? "");
    setSlug(blog?.slug ?? "");
    setExcerpt(blog?.excerpt ?? "");
    setContent(blog?.content ?? "");
    setCategory(blog?.category ?? "");
    setTagsText(arrayToTagsText(blog?.tags));
    setCluster(blog?.cluster ?? "");
    setIsPillar(blog?.is_pillar ?? false);
    setFeatured(blog?.featured ?? false);
    setFocusKeyword(blog?.focus_keyword ?? "");
    setSecondaryKeywordsText(arrayToTagsText(blog?.secondary_keywords));
    setSeoMetaTitle(blog?.seo_meta_title ?? "");
    setSeoMetaDescription(blog?.seo_meta_description ?? "");
    setFaqPairs(faqToPairs(blog?.faq));
    setStatus(blog?.status ?? "draft");
    setFieldErrors({});
    setBanner(null);
  }, [blog]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors: FieldErrors = {};
    if (!title.trim()) errors.title = "Title is required";
    if (!excerpt.trim()) errors.excerpt = "Excerpt is required";
    if (!content.trim()) errors.content = "Content is required";
    if (!category.trim()) errors.category = "Category is required";
    if (tagsToArray(tagsText).length === 0) errors.tags = "At least one tag is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const payload: CreateBlogPayload = {
      title: title.trim(),
      excerpt: excerpt.trim(),
      content,
      category: category.trim(),
      tags: tagsToArray(tagsText),
      cluster: cluster.trim() || undefined,
      is_pillar: isPillar,
      featured,
      focus_keyword: focusKeyword.trim() || undefined,
      secondary_keywords: tagsToArray(secondaryKeywordsText),
      seo_meta_title: seoMetaTitle.trim() || undefined,
      seo_meta_description: seoMetaDescription.trim() || undefined,
      faq: pairsToFaq(faqPairs),
      status,
    };

    const response = blog
      ? await BlogService.updateBlog(blog.slug, payload)
      : await BlogService.createBlog(slug.trim() ? { ...payload, slug: slug.trim() } : payload);

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: blog ? "Blog updated" : "Blog created" });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save blog" });
    }
  };

  return {
    title,
    setTitle,
    slug,
    setSlug,
    excerpt,
    setExcerpt,
    content,
    setContent,
    category,
    setCategory,
    tagsText,
    setTagsText,
    cluster,
    setCluster,
    isPillar,
    setIsPillar,
    featured,
    setFeatured,
    focusKeyword,
    setFocusKeyword,
    secondaryKeywordsText,
    setSecondaryKeywordsText,
    seoMetaTitle,
    setSeoMetaTitle,
    seoMetaDescription,
    setSeoMetaDescription,
    faqPairs,
    setFaqPairs,
    status,
    setStatus,
    fieldErrors,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(blog),
  };
}

"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import RadioGroup from "@/components/ui/RadioGroup";
import KeyValueInput from "@/components/ui/KeyValueInput";
import { useBlogForm } from "@/hooks/blogs/useBlogForm";
import { Blog } from "@/services/blogs/blog.types";

interface BlogFormProps {
  blog: Blog | null;
  onSaved: (blog: Blog) => void;
}

export default function BlogForm({ blog, onSaved }: BlogFormProps) {
  const {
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
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = useBlogForm({ blog, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={fieldErrors.title} />

      {isEditing && (
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground">Cover image</span>
          <div className="flex items-center gap-3 rounded-lg border border-border-strong bg-surface p-3">
            {blog?.cover_image ? (
              <>
                <img
                  src={blog.cover_image.src}
                  alt={blog.cover_image.alt}
                  className="w-20 h-20 rounded-lg object-cover border border-border shrink-0"
                />
                <div className="min-w-0 text-sm">
                  <p className="truncate text-foreground">{blog.cover_image.alt || "No alt text"}</p>
                  {blog.cover_image.caption && (
                    <p className="truncate text-muted-foreground">{blog.cover_image.caption}</p>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="w-20 h-20 rounded-lg border border-dashed border-border-strong flex items-center justify-center shrink-0 text-subtle-foreground">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 4.5h18v15H3v-15z"
                    />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 10.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                  </svg>
                </div>
                <p className="text-sm text-muted-foreground">No cover image set for this post</p>
              </>
            )}
          </div>
          <p className="text-xs text-subtle-foreground">
            Read-only — cover images aren&apos;t editable from this form yet.
          </p>
        </div>
      )}

      {isEditing ? (
        <Input label="Slug" value={slug} disabled className="opacity-60" />
      ) : (
        <Input
          label="Slug (optional)"
          placeholder="Auto-generated from title if left blank"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
        />
      )}

      <Textarea
        label="Excerpt"
        value={excerpt}
        onChange={(e) => setExcerpt(e.target.value)}
        error={fieldErrors.excerpt}
      />

      <Textarea
        label="Content"
        rows={10}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        error={fieldErrors.content}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          error={fieldErrors.category}
        />
        <Input label="Cluster (optional)" value={cluster} onChange={(e) => setCluster(e.target.value)} />
      </div>

      <Input
        label="Tags (comma-separated)"
        placeholder="quran, tafsir, ramadan"
        value={tagsText}
        onChange={(e) => setTagsText(e.target.value)}
        error={fieldErrors.tags}
      />

      <div className="flex items-center gap-5">
        <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="w-3.5 h-3.5 accent-accent"
          />
          Featured
        </label>
        <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={isPillar}
            onChange={(e) => setIsPillar(e.target.checked)}
            className="w-3.5 h-3.5 accent-accent"
          />
          Pillar content
        </label>
      </div>

      <RadioGroup
        name="status"
        label="Status"
        value={status}
        onChange={setStatus}
        options={[
          { label: "Draft", value: "draft" },
          { label: "Published", value: "published" },
        ]}
      />

      <Input
        label="Focus keyword (optional)"
        value={focusKeyword}
        onChange={(e) => setFocusKeyword(e.target.value)}
      />

      <Input
        label="Secondary keywords (comma-separated, optional)"
        value={secondaryKeywordsText}
        onChange={(e) => setSecondaryKeywordsText(e.target.value)}
      />

      <Input
        label="SEO meta title (optional)"
        value={seoMetaTitle}
        onChange={(e) => setSeoMetaTitle(e.target.value)}
      />

      <Textarea
        label="SEO meta description (optional)"
        value={seoMetaDescription}
        onChange={(e) => setSeoMetaDescription(e.target.value)}
      />

      <KeyValueInput
        label="FAQ (optional)"
        pairs={faqPairs}
        onChange={setFaqPairs}
        keyPlaceholder="Question"
        valuePlaceholder="Answer"
        addLabel="Add FAQ item"
      />

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create blog"}
        </Button>
      </div>
    </form>
  );
}

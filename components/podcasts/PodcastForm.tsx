"use client";

import { useState } from "react";
import Image from "next/image";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import ImageLightbox from "@/components/ui/ImageLightbox";
import { usePodcastForm } from "@/hooks/podcasts/usePodcastForm";
import { Podcast } from "@/services/podcasts/podcast.types";

interface PodcastFormProps {
  podcast: Podcast | null;
  onSaved: (podcast: Podcast) => void;
}

export default function PodcastForm({ podcast, onSaved }: PodcastFormProps) {
  const {
    title,
    setTitle,
    description,
    setDescription,
    duration,
    setDuration,
    audioUrl,
    setAudioUrl,
    image,
    setImage,
    narrator,
    setNarrator,
    category,
    setCategory,
    tagsText,
    setTagsText,
    listens,
    setListens,
    publishedAt,
    setPublishedAt,
    archive,
    setArchive,
    fieldErrors,
    banner,
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = usePodcastForm({ podcast, onSaved });

  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={fieldErrors.title} />

      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        error={fieldErrors.description}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Narrator"
          value={narrator}
          onChange={(e) => setNarrator(e.target.value)}
          error={fieldErrors.narrator}
        />
        <Input
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          error={fieldErrors.category}
        />
      </div>

      <Input
        label="Audio URL"
        placeholder="https://…"
        value={audioUrl}
        onChange={(e) => setAudioUrl(e.target.value)}
        error={fieldErrors.audio_url}
      />

      <div className="flex flex-col gap-1.5">
        <Input
          label="Image URL (optional)"
          placeholder="https://…"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          error={fieldErrors.image}
        />
        {image.trim() && (
          <div className="flex items-center gap-3 rounded-lg border border-border-strong bg-surface p-3">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="block rounded-lg shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Image
                key={image.trim()}
                src={image.trim()}
                alt=""
                width={80}
                height={80}
                unoptimized
                className="w-20 h-20 rounded-lg object-cover border border-border hover:opacity-80 transition-opacity"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </button>
            <span className="text-sm text-muted-foreground">Preview</span>
          </div>
        )}
      </div>

      <ImageLightbox src={previewOpen ? image.trim() : null} onClose={() => setPreviewOpen(false)} />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Duration (seconds)"
          type="number"
          min={0}
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          error={fieldErrors.duration}
        />
        <Input
          label="Listens"
          type="number"
          min={0}
          placeholder="0"
          value={listens}
          onChange={(e) => setListens(e.target.value)}
        />
      </div>

      <Input
        label="Tags (comma-separated)"
        placeholder="quran, tafsir, ramadan"
        value={tagsText}
        onChange={(e) => setTagsText(e.target.value)}
        error={fieldErrors.tags}
      />

      <Input
        label="Published at (optional)"
        type="datetime-local"
        value={publishedAt}
        onChange={(e) => setPublishedAt(e.target.value)}
      />

      <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
        <input
          type="checkbox"
          checked={archive}
          onChange={(e) => setArchive(e.target.checked)}
          className="w-3.5 h-3.5 accent-accent"
        />
        Archive
      </label>

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create podcast"}
        </Button>
      </div>
    </form>
  );
}

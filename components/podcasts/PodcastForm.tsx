"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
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
    fieldErrors,
    banner,
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = usePodcastForm({ podcast, onSaved });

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

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create podcast"}
        </Button>
      </div>
    </form>
  );
}

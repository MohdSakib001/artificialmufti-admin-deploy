"use client";

import { FormEvent, useEffect, useState } from "react";
import { PodcastService } from "@/services/podcasts/podcast.service";
import { Podcast } from "@/services/podcasts/podcast.types";
import { arrayToTagsText, tagsToArray } from "@/utils/format/tags";
import { fromDatetimeLocalValue, toDatetimeLocalValue } from "@/utils/format/datetimeLocal";

interface FieldErrors {
  title?: string;
  description?: string;
  duration?: string;
  audio_url?: string;
  image?: string;
  narrator?: string;
  category?: string;
  tags?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UsePodcastFormOptions {
  podcast: Podcast | null;
  onSaved: (podcast: Podcast) => void;
}

export function usePodcastForm({ podcast, onSaved }: UsePodcastFormOptions) {
  const [title, setTitle] = useState(podcast?.title ?? "");
  const [description, setDescription] = useState(podcast?.description ?? "");
  const [duration, setDuration] = useState(podcast ? String(podcast.duration) : "");
  const [audioUrl, setAudioUrl] = useState(podcast?.audio_url ?? "");
  const [image, setImage] = useState(podcast?.image ?? "");
  const [narrator, setNarrator] = useState(podcast?.narrator ?? "");
  const [category, setCategory] = useState(podcast?.category ?? "");
  const [tagsText, setTagsText] = useState(arrayToTagsText(podcast?.tags));
  const [listens, setListens] = useState(podcast ? String(podcast.listens) : "");
  const [publishedAt, setPublishedAt] = useState(toDatetimeLocalValue(podcast?.published_at));
  const [archive, setArchive] = useState(podcast?.archive ?? false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTitle(podcast?.title ?? "");
    setDescription(podcast?.description ?? "");
    setDuration(podcast ? String(podcast.duration) : "");
    setAudioUrl(podcast?.audio_url ?? "");
    setImage(podcast?.image ?? "");
    setNarrator(podcast?.narrator ?? "");
    setCategory(podcast?.category ?? "");
    setTagsText(arrayToTagsText(podcast?.tags));
    setListens(podcast ? String(podcast.listens) : "");
    setPublishedAt(toDatetimeLocalValue(podcast?.published_at));
    setArchive(podcast?.archive ?? false);
    setFieldErrors({});
    setBanner(null);
  }, [podcast]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors: FieldErrors = {};
    if (!title.trim()) errors.title = "Title is required";
    if (!description.trim()) errors.description = "Description is required";
    if (!duration.trim() || Number.isNaN(Number(duration))) errors.duration = "Duration (seconds) is required";
    if (!audioUrl.trim()) errors.audio_url = "Audio URL is required";
    if (!narrator.trim()) errors.narrator = "Narrator is required";
    if (!category.trim()) errors.category = "Category is required";
    if (tagsToArray(tagsText).length === 0) errors.tags = "At least one tag is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    const payload = {
      title: title.trim(),
      description: description.trim(),
      duration: Number(duration),
      audio_url: audioUrl.trim(),
      image: image.trim() || undefined,
      narrator: narrator.trim(),
      category: category.trim(),
      tags: tagsToArray(tagsText),
      listens: listens.trim() ? Number(listens) : undefined,
      published_at: fromDatetimeLocalValue(publishedAt),
      archive,
    };

    const response = podcast
      ? await PodcastService.updatePodcast(podcast.id, payload)
      : await PodcastService.createPodcast(payload);

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: podcast ? "Podcast updated" : "Podcast created" });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save podcast" });
    }
  };

  return {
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
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(podcast),
  };
}

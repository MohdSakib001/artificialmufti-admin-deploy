"use client";

import { FormEvent, useEffect, useState } from "react";
import { RecitationService } from "@/services/recitations/recitation.service";
import { Recitation, RecitationVerse } from "@/services/recitations/recitation.types";

interface FieldErrors {
  surah_number?: string;
  surah_name?: string;
  surah_english_name?: string;
  audio_url?: string;
  duration_sec?: string;
  verses?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UseRecitationFormOptions {
  recitation: Recitation | null;
  onSaved: (recitation: Recitation) => void;
}

function versesToText(verses: RecitationVerse[] | null | undefined): string {
  return verses && verses.length > 0 ? JSON.stringify(verses, null, 2) : "";
}

export function useRecitationForm({ recitation, onSaved }: UseRecitationFormOptions) {
  const [surahNumber, setSurahNumber] = useState(recitation ? String(recitation.surah_number) : "");
  const [surahName, setSurahName] = useState(recitation?.surah_name ?? "");
  const [surahEnglishName, setSurahEnglishName] = useState(recitation?.surah_english_name ?? "");
  const [audioUrl, setAudioUrl] = useState(recitation?.audio_url ?? "");
  const [durationSec, setDurationSec] = useState(recitation ? String(recitation.duration_sec) : "");
  const [versesText, setVersesText] = useState(versesToText(recitation?.verses));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSurahNumber(recitation ? String(recitation.surah_number) : "");
    setSurahName(recitation?.surah_name ?? "");
    setSurahEnglishName(recitation?.surah_english_name ?? "");
    setAudioUrl(recitation?.audio_url ?? "");
    setDurationSec(recitation ? String(recitation.duration_sec) : "");
    setVersesText(versesToText(recitation?.verses));
    setFieldErrors({});
    setBanner(null);
  }, [recitation]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors: FieldErrors = {};
    if (!recitation && (!surahNumber.trim() || Number.isNaN(Number(surahNumber)))) {
      errors.surah_number = "Surah number is required";
    }
    if (!surahName.trim()) errors.surah_name = "Surah name is required";
    if (!surahEnglishName.trim()) errors.surah_english_name = "English name is required";
    if (!audioUrl.trim()) errors.audio_url = "Audio URL is required";
    if (!durationSec.trim() || Number.isNaN(Number(durationSec))) {
      errors.duration_sec = "Duration (seconds) is required";
    }

    let verses: RecitationVerse[] | undefined;
    if (versesText.trim()) {
      try {
        const parsed = JSON.parse(versesText);
        if (!Array.isArray(parsed)) throw new Error("not an array");
        verses = parsed;
      } catch {
        errors.verses = "Verses must be a valid JSON array";
      }
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const response = recitation
      ? await RecitationService.updateRecitation(recitation.surah_number, {
          surah_name: surahName.trim(),
          surah_english_name: surahEnglishName.trim(),
          audio_url: audioUrl.trim(),
          duration_sec: Number(durationSec),
          verses,
        })
      : await RecitationService.createRecitation({
          surah_number: Number(surahNumber),
          surah_name: surahName.trim(),
          surah_english_name: surahEnglishName.trim(),
          audio_url: audioUrl.trim(),
          duration_sec: Number(durationSec),
          verses,
        });

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: recitation ? "Recitation updated" : "Recitation created" });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save recitation" });
    }
  };

  return {
    surahNumber,
    setSurahNumber,
    surahName,
    setSurahName,
    surahEnglishName,
    setSurahEnglishName,
    audioUrl,
    setAudioUrl,
    durationSec,
    setDurationSec,
    versesText,
    setVersesText,
    fieldErrors,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(recitation),
  };
}

"use client";

import { FormEvent, useEffect, useState } from "react";
import { DailyVerseService } from "@/services/daily-verse/daily-verse.service";
import { CreateDailyVersePayload, DailyVerse } from "@/services/daily-verse/daily-verse.types";

// Mirrors the backend's CreateDailyVerseDto @Min/@Max rules.
const SURAH_MIN = 1;
const SURAH_MAX = 114;

interface FieldErrors {
  surah_number?: string;
  verse_number?: string;
  verse_end?: string;
  surah_name?: string;
  arabic?: string;
  translation?: string;
  transliteration?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UseDailyVerseFormOptions {
  verse: DailyVerse | null;
  onSaved: (verse: DailyVerse) => void;
}

export function useDailyVerseForm({ verse, onSaved }: UseDailyVerseFormOptions) {
  const [surahNumber, setSurahNumber] = useState(String(verse?.surah_number ?? ""));
  const [verseNumber, setVerseNumber] = useState(String(verse?.verse_number ?? ""));
  // Blank means "single ayah" — the backend defaults verse_end to verse_number.
  const [verseEnd, setVerseEnd] = useState(
    verse && verse.verse_end > verse.verse_number ? String(verse.verse_end) : ""
  );
  const [surahName, setSurahName] = useState(verse?.surah_name ?? "");
  const [arabic, setArabic] = useState(verse?.arabic ?? "");
  const [translation, setTranslation] = useState(verse?.translation ?? "");
  const [transliteration, setTransliteration] = useState(verse?.transliteration ?? "");
  const [isActive, setIsActive] = useState(verse?.is_active ?? true);
  const [sortOrder, setSortOrder] = useState(String(verse?.sort_order ?? 0));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // The drawer reuses this component across rows, so every field has to reset.
  useEffect(() => {
    setSurahNumber(String(verse?.surah_number ?? ""));
    setVerseNumber(String(verse?.verse_number ?? ""));
    setVerseEnd(verse && verse.verse_end > verse.verse_number ? String(verse.verse_end) : "");
    setSurahName(verse?.surah_name ?? "");
    setArabic(verse?.arabic ?? "");
    setTranslation(verse?.translation ?? "");
    setTransliteration(verse?.transliteration ?? "");
    setIsActive(verse?.is_active ?? true);
    setSortOrder(String(verse?.sort_order ?? 0));
    setFieldErrors({});
    setBanner(null);
  }, [verse]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const surah = Number(surahNumber);
    const ayah = Number(verseNumber);
    const end = verseEnd.trim() === "" ? ayah : Number(verseEnd);

    const errors: FieldErrors = {};

    if (!Number.isInteger(surah) || surah < SURAH_MIN || surah > SURAH_MAX) {
      errors.surah_number = `Must be a number between ${SURAH_MIN} and ${SURAH_MAX}`;
    }
    if (!Number.isInteger(ayah) || ayah < 1) {
      errors.verse_number = "Must be a verse number of 1 or more";
    }
    if (verseEnd.trim() !== "" && (!Number.isInteger(end) || end < ayah)) {
      errors.verse_end = "Must be greater than or equal to the start verse";
    }
    if (!surahName.trim()) errors.surah_name = "Surah name is required";
    if (!arabic.trim()) errors.arabic = "Arabic text is required";
    if (!translation.trim()) errors.translation = "Translation is required";
    if (!transliteration.trim()) errors.transliteration = "Transliteration is required";

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const payload: CreateDailyVersePayload = {
      surah_number: surah,
      verse_number: ayah,
      verse_end: end,
      surah_name: surahName.trim(),
      arabic: arabic.trim(),
      translation: translation.trim(),
      transliteration: transliteration.trim(),
      is_active: isActive,
      sort_order: Number(sortOrder) || 0,
    };

    const response = verse
      ? await DailyVerseService.updateVerse(verse.id, payload)
      : await DailyVerseService.createVerse(payload);

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: verse ? "Verse updated" : "Verse created" });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save verse" });
    }
  };

  return {
    surahNumber,
    setSurahNumber,
    verseNumber,
    setVerseNumber,
    verseEnd,
    setVerseEnd,
    surahName,
    setSurahName,
    arabic,
    setArabic,
    translation,
    setTranslation,
    transliteration,
    setTransliteration,
    isActive,
    setIsActive,
    sortOrder,
    setSortOrder,
    fieldErrors,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(verse),
  };
}

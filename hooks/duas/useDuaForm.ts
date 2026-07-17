"use client";

import { FormEvent, useEffect, useState } from "react";
import { DuaService } from "@/services/duas/dua.service";
import { CreateDuaPayload, Dua } from "@/services/duas/dua.types";

interface FieldErrors {
  category_id?: string;
  title?: string;
  arabic_text?: string;
  transliteration?: string;
  english_meaning?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface Options {
  dua: Dua | null;
  onSaved: (dua: Dua) => void;
}

export function useDuaForm({ dua, onSaved }: Options) {
  const [categoryId, setCategoryId] = useState(dua?.category_id ?? "");
  const [title, setTitle] = useState(dua?.title ?? "");
  const [arabicText, setArabicText] = useState(dua?.arabic_text ?? "");
  const [transliteration, setTransliteration] = useState(dua?.transliteration ?? "");
  const [englishMeaning, setEnglishMeaning] = useState(dua?.english_meaning ?? "");
  const [urduMeaning, setUrduMeaning] = useState(dua?.urdu_meaning ?? "");
  const [source, setSource] = useState(dua?.source ?? "");
  const [reference, setReference] = useState(dua?.reference ?? "");
  const [authenticity, setAuthenticity] = useState(dua?.authenticity ?? "");
  const [occasion, setOccasion] = useState(dua?.occasion ?? "");
  const [isActive, setIsActive] = useState(dua?.is_active ?? true);
  const [sortOrder, setSortOrder] = useState(String(dua?.sort_order ?? 0));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // The drawer reuses this component across rows, so every field has to reset.
  useEffect(() => {
    setCategoryId(dua?.category_id ?? "");
    setTitle(dua?.title ?? "");
    setArabicText(dua?.arabic_text ?? "");
    setTransliteration(dua?.transliteration ?? "");
    setEnglishMeaning(dua?.english_meaning ?? "");
    setUrduMeaning(dua?.urdu_meaning ?? "");
    setSource(dua?.source ?? "");
    setReference(dua?.reference ?? "");
    setAuthenticity(dua?.authenticity ?? "");
    setOccasion(dua?.occasion ?? "");
    setIsActive(dua?.is_active ?? true);
    setSortOrder(String(dua?.sort_order ?? 0));
    setFieldErrors({});
    setBanner(null);
  }, [dua]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors: FieldErrors = {};
    if (!categoryId) errors.category_id = "Pick a category";
    if (!title.trim()) errors.title = "Title is required";
    if (!arabicText.trim()) errors.arabic_text = "Arabic text is required";
    if (!transliteration.trim()) errors.transliteration = "Transliteration is required";
    if (!englishMeaning.trim()) errors.english_meaning = "English meaning is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const payload: CreateDuaPayload = {
      category_id: categoryId,
      title: title.trim(),
      arabic_text: arabicText.trim(),
      transliteration: transliteration.trim(),
      english_meaning: englishMeaning.trim(),
      urdu_meaning: urduMeaning.trim() || undefined,
      source: source.trim() || undefined,
      reference: reference.trim() || undefined,
      authenticity: authenticity.trim() || undefined,
      occasion: occasion.trim() || undefined,
      is_active: isActive,
      sort_order: Number(sortOrder) || 0,
    };

    const response = dua
      ? await DuaService.updateDua(dua.id, payload)
      : await DuaService.createDua(payload);

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: dua ? "Dua updated" : "Dua created" });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save dua" });
    }
  };

  return {
    categoryId,
    setCategoryId,
    title,
    setTitle,
    arabicText,
    setArabicText,
    transliteration,
    setTransliteration,
    englishMeaning,
    setEnglishMeaning,
    urduMeaning,
    setUrduMeaning,
    source,
    setSource,
    reference,
    setReference,
    authenticity,
    setAuthenticity,
    occasion,
    setOccasion,
    isActive,
    setIsActive,
    sortOrder,
    setSortOrder,
    fieldErrors,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(dua),
  };
}

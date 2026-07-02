"use client";

import { FormEvent, useEffect, useState } from "react";
import { MuslimNameService } from "@/services/muslim-names/muslim-name.service";
import { MuslimName, MuslimNameGender } from "@/services/muslim-names/muslim-name.types";

interface FieldErrors {
  english_name?: string;
  arabic_name?: string;
  meaning?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UseMuslimNameFormOptions {
  name: MuslimName | null;
  onSaved: (name: MuslimName) => void;
}

export function useMuslimNameForm({ name, onSaved }: UseMuslimNameFormOptions) {
  const [englishName, setEnglishName] = useState(name?.english_name ?? "");
  const [arabicName, setArabicName] = useState(name?.arabic_name ?? "");
  const [meaning, setMeaning] = useState(name?.meaning ?? "");
  const [gender, setGender] = useState<MuslimNameGender>(name?.gender ?? "male");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setEnglishName(name?.english_name ?? "");
    setArabicName(name?.arabic_name ?? "");
    setMeaning(name?.meaning ?? "");
    setGender(name?.gender ?? "male");
    setFieldErrors({});
    setBanner(null);
  }, [name]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors: FieldErrors = {};
    if (!englishName.trim()) errors.english_name = "English name is required";
    if (!arabicName.trim()) errors.arabic_name = "Arabic name is required";
    if (!meaning.trim()) errors.meaning = "Meaning is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    const payload = {
      english_name: englishName.trim(),
      arabic_name: arabicName.trim(),
      meaning: meaning.trim(),
      gender,
    };

    const response = name
      ? await MuslimNameService.updateName(name.id, payload)
      : await MuslimNameService.createName(payload);

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: name ? "Name updated" : "Name created" });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save name" });
    }
  };

  return {
    englishName,
    setEnglishName,
    arabicName,
    setArabicName,
    meaning,
    setMeaning,
    gender,
    setGender,
    fieldErrors,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(name),
  };
}

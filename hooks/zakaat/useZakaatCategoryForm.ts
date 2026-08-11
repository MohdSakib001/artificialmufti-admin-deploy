"use client";

import { FormEvent, useEffect, useState } from "react";
import { ZakaatService } from "@/services/zakaat/zakaat.service";
import { CreateZakaatCategoryPayload, ZakaatCategory } from "@/services/zakaat/zakaat.types";

// Must match the backend's CreateZakaatCategoryDto @Matches rule.
const ID_PATTERN = /^[a-z0-9_]+$/;

interface FieldErrors {
  id?: string;
  label?: string;
  icon?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UseZakaatCategoryFormOptions {
  category: ZakaatCategory | null;
  onSaved: (category: ZakaatCategory) => void;
}

export function useZakaatCategoryForm({ category, onSaved }: UseZakaatCategoryFormOptions) {
  const [id, setId] = useState(category?.id ?? "");
  const [label, setLabel] = useState(category?.label ?? "");
  const [icon, setIcon] = useState(category?.icon ?? "");
  const [zakaatable, setZakaatable] = useState(category?.zakaatable ?? true);
  const [isActive, setIsActive] = useState(category?.is_active ?? true);
  const [sortOrder, setSortOrder] = useState(String(category?.sort_order ?? 0));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setId(category?.id ?? "");
    setLabel(category?.label ?? "");
    setIcon(category?.icon ?? "");
    setZakaatable(category?.zakaatable ?? true);
    setIsActive(category?.is_active ?? true);
    setSortOrder(String(category?.sort_order ?? 0));
    setFieldErrors({});
    setBanner(null);
  }, [category]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors: FieldErrors = {};
    if (!category && !ID_PATTERN.test(id.trim())) {
      errors.id = "Lowercase slug only, e.g. crypto_assets";
    }
    if (!label.trim()) errors.label = "Label is required";
    // Unlike POI, icon is required: the app renders nothing at all for a missing
    // or unknown icon name, so an empty value ships an invisible category.
    if (!icon.trim()) errors.icon = "Icon is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const payload: CreateZakaatCategoryPayload = {
      id: id.trim(),
      label: label.trim(),
      icon: icon.trim(),
      zakaatable,
      is_active: isActive,
      sort_order: Number(sortOrder) || 0,
    };

    const response = category
      ? await ZakaatService.updateCategory(category.id, payload)
      : await ZakaatService.createCategory(payload);

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: category ? "Category updated" : "Category created" });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save category" });
    }
  };

  return {
    id,
    setId,
    label,
    setLabel,
    icon,
    setIcon,
    zakaatable,
    setZakaatable,
    isActive,
    setIsActive,
    sortOrder,
    setSortOrder,
    fieldErrors,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(category),
  };
}

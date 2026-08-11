"use client";

import { FormEvent, useEffect, useState } from "react";
import { FiqhService } from "@/services/fiqh/fiqh.service";
import { CreateFiqhCategoryPayload, FiqhCategory } from "@/services/fiqh/fiqh.types";

// Must match the backend's CreateFiqhCategoryDto @Matches rule.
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

interface Options {
  category: FiqhCategory | null;
  onSaved: (category: FiqhCategory) => void;
}

export function useFiqhCategoryForm({ category, onSaved }: Options) {
  const [id, setId] = useState(category?.id ?? "");
  const [label, setLabel] = useState(category?.label ?? "");
  const [icon, setIcon] = useState(category?.icon ?? "");
  const [isActive, setIsActive] = useState(category?.is_active ?? true);
  const [sortOrder, setSortOrder] = useState(String(category?.sort_order ?? 0));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setId(category?.id ?? "");
    setLabel(category?.label ?? "");
    setIcon(category?.icon ?? "");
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
      errors.id = "Lowercase slug only, e.g. inheritance";
    }
    if (!label.trim()) errors.label = "Label is required";
    // Required, not optional: the app renders nothing at all for an unknown icon
    // name, so an empty value ships an invisible category.
    if (!icon.trim()) errors.icon = "Icon is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const payload: CreateFiqhCategoryPayload = {
      id: id.trim(),
      label: label.trim(),
      icon: icon.trim(),
      is_active: isActive,
      sort_order: Number(sortOrder) || 0,
    };

    const response = category
      ? await FiqhService.updateCategory(category.id, payload)
      : await FiqhService.createCategory(payload);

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

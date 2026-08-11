"use client";

import { FormEvent, useEffect, useState } from "react";
import { DuaService } from "@/services/duas/dua.service";
import { CreateDuaCategoryPayload, DuaCategory } from "@/services/duas/dua.types";

// Must match the backend's CreateDuaCategoryDto @Matches rule.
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
  category: DuaCategory | null;
  onSaved: (category: DuaCategory) => void;
}

export function useDuaCategoryForm({ category, onSaved }: Options) {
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
      errors.id = "Lowercase slug only, e.g. morning_adhkar";
    }
    if (!label.trim()) errors.label = "Label is required";
    // Required, not optional: the app renders nothing at all for an unknown icon
    // name, so an empty value ships an invisible category.
    if (!icon.trim()) errors.icon = "Icon is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const payload: CreateDuaCategoryPayload = {
      id: id.trim(),
      label: label.trim(),
      icon: icon.trim(),
      is_active: isActive,
      sort_order: Number(sortOrder) || 0,
    };

    const response = category
      ? await DuaService.updateCategory(category.id, payload)
      : await DuaService.createCategory(payload);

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

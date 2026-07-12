"use client";

import { FormEvent, useEffect, useState } from "react";
import { PoiCategoryService } from "@/services/poi-categories/poi-category.service";
import { CreatePoiCategoryPayload, PoiCategory } from "@/services/poi-categories/poi-category.types";

const ID_PATTERN = /^[a-z][a-z0-9_]*$/;

interface FieldErrors {
  id?: string;
  label?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UsePoiCategoryFormOptions {
  category: PoiCategory | null;
  onSaved: (category: PoiCategory) => void;
}

export function usePoiCategoryForm({ category, onSaved }: UsePoiCategoryFormOptions) {
  const [id, setId] = useState(category?.id ?? "");
  const [label, setLabel] = useState(category?.label ?? "");
  const [icon, setIcon] = useState(category?.icon ?? "");
  const [overpassFilter, setOverpassFilter] = useState(category?.overpass_filter ?? "");
  const [googleIncludedType, setGoogleIncludedType] = useState(category?.google_included_type ?? "");
  const [isActive, setIsActive] = useState(category?.is_active ?? true);
  const [sortOrder, setSortOrder] = useState(String(category?.sort_order ?? 0));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setId(category?.id ?? "");
    setLabel(category?.label ?? "");
    setIcon(category?.icon ?? "");
    setOverpassFilter(category?.overpass_filter ?? "");
    setGoogleIncludedType(category?.google_included_type ?? "");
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
      errors.id = "Lowercase snake_case only, e.g. hindu_temple";
    }
    if (!label.trim()) errors.label = "Label is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const payload: CreatePoiCategoryPayload = {
      id: id.trim(),
      label: label.trim(),
      icon: icon.trim() || undefined,
      overpass_filter: overpassFilter.trim() || undefined,
      google_included_type: googleIncludedType.trim() || undefined,
      is_active: isActive,
      sort_order: Number(sortOrder) || 0,
    };

    const response = category
      ? await PoiCategoryService.updateCategory(category.id, payload)
      : await PoiCategoryService.createCategory(payload);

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
    overpassFilter,
    setOverpassFilter,
    googleIncludedType,
    setGoogleIncludedType,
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

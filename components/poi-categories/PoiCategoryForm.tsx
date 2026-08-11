"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { usePoiCategoryForm } from "@/hooks/poi-categories/usePoiCategoryForm";
import { PoiCategory } from "@/services/poi-categories/poi-category.types";

interface PoiCategoryFormProps {
  category: PoiCategory | null;
  onSaved: (category: PoiCategory) => void;
}

export default function PoiCategoryForm({ category, onSaved }: PoiCategoryFormProps) {
  const {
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
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = usePoiCategoryForm({ category, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <Input
        label="ID"
        value={id}
        onChange={(e) => setId(e.target.value)}
        disabled={isEditing}
        placeholder="hindu_temple"
        error={fieldErrors.id}
      />
      {isEditing && <p className="-mt-2.5 text-xs text-subtle-foreground">Can&apos;t be changed after creation</p>}

      <Input
        label="Label"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="Hindu Temples"
        error={fieldErrors.label}
      />

      <Input label="Icon" value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="temple" />

      <Textarea
        label="Overpass filter"
        value={overpassFilter}
        onChange={(e) => setOverpassFilter(e.target.value)}
        placeholder='["amenity"="place_of_worship"]["religion"="hindu"]'
        className="font-mono text-xs"
      />

      <Input
        label="Google included type"
        value={googleIncludedType}
        onChange={(e) => setGoogleIncludedType(e.target.value)}
        placeholder="hindu_temple"
      />

      <Input
        label="Sort order"
        type="number"
        value={sortOrder}
        onChange={(e) => setSortOrder(e.target.value)}
      />

      <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="w-3.5 h-3.5 accent-accent"
        />
        Active
      </label>

      <Button type="submit" disabled={isSubmitting} className="self-start">
        {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create category"}
      </Button>
    </form>
  );
}

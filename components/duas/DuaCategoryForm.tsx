"use client";

import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { useDuaCategoryForm } from "@/hooks/duas/useDuaCategoryForm";
import { DuaCategory } from "@/services/duas/dua.types";

interface DuaCategoryFormProps {
  category: DuaCategory | null;
  onSaved: (category: DuaCategory) => void;
}

export default function DuaCategoryForm({ category, onSaved }: DuaCategoryFormProps) {
  const {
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
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = useDuaCategoryForm({ category, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <Input
        label="ID"
        value={id}
        onChange={(e) => setId(e.target.value)}
        disabled={isEditing}
        placeholder="morning_adhkar"
        error={fieldErrors.id}
      />
      {isEditing && <p className="-mt-2.5 text-xs text-subtle-foreground">Can&apos;t be changed after creation</p>}

      <Input
        label="Label"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="Morning Adhkar"
        error={fieldErrors.label}
      />
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Shown in the app exactly as typed — this is not a translation key.
      </p>

      <Input
        label="Icon"
        value={icon}
        onChange={(e) => setIcon(e.target.value)}
        placeholder="sunHorizon"
        error={fieldErrors.icon}
      />
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Must be a key from the app&apos;s icon registry (src/constants/icons.ts), e.g. moon, drop, mosque,
        sunHorizon. An unknown name renders nothing at all.
      </p>

      <Input label="Sort order" type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />

      <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="w-3.5 h-3.5 accent-accent"
        />
        Active
      </label>
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Inactive categories disappear from the app&apos;s grid. Use this to retire a category that has duas filed
        under it — those can&apos;t be deleted.
      </p>

      <Button type="submit" disabled={isSubmitting} className="self-start">
        {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create category"}
      </Button>
    </form>
  );
}

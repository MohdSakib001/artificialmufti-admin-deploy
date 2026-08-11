"use client";

import Input from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { useZakaatCategoryForm } from "@/hooks/zakaat/useZakaatCategoryForm";
import { ZakaatCategory } from "@/services/zakaat/zakaat.types";

interface ZakaatCategoryFormProps {
  category: ZakaatCategory | null;
  onSaved: (category: ZakaatCategory) => void;
}

export default function ZakaatCategoryForm({ category, onSaved }: ZakaatCategoryFormProps) {
  const {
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
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = useZakaatCategoryForm({ category, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <Input
        label="ID"
        value={id}
        onChange={(e) => setId(e.target.value)}
        disabled={isEditing}
        placeholder="crypto_assets"
        error={fieldErrors.id}
      />
      {isEditing ? (
        <p className="-mt-2.5 text-xs text-subtle-foreground">Can&apos;t be changed after creation</p>
      ) : (
        <p className="-mt-2.5 text-xs text-subtle-foreground">
          Also the translation key the app looks up (zakaat.categories.&lt;id&gt;.label).
        </p>
      )}

      <Input
        label="Label"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="Crypto Assets"
        error={fieldErrors.label}
      />
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Shown on app builds that have no translation for this ID yet.
      </p>

      <Input
        label="Icon"
        value={icon}
        onChange={(e) => setIcon(e.target.value)}
        placeholder="wallet"
        error={fieldErrors.icon}
      />
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Must be a key from the app&apos;s icon registry (src/constants/icons.ts), e.g. wallet, diamond, coins. An
        unknown name falls back to the default icon.
      </p>

      <Input label="Sort order" type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />

      <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
        <input
          type="checkbox"
          checked={zakaatable}
          onChange={(e) => setZakaatable(e.target.checked)}
          className="w-3.5 h-3.5 accent-accent"
        />
        Zakaatable
      </label>
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Off means the category is a liability, deducted from zakaatable wealth (like Debts). Changing this
        reclassifies every asset already filed under it.
      </p>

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

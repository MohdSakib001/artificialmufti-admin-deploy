"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { useDuaForm } from "@/hooks/duas/useDuaForm";
import { Dua, DuaCategory } from "@/services/duas/dua.types";

interface DuaFormProps {
  dua: Dua | null;
  categories: DuaCategory[];
  onSaved: (dua: Dua) => void;
}

const SELECT_CLASS =
  "w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-foreground";

export default function DuaForm({ dua, categories, onSaved }: DuaFormProps) {
  const {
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
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = useDuaForm({ dua, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="dua-category" className="text-sm font-medium text-foreground">
          Category
        </label>
        <select
          id="dua-category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className={SELECT_CLASS}
        >
          <option value="">Select…</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        {fieldErrors.category_id && <p className="text-xs text-danger">{fieldErrors.category_id}</p>}
      </div>

      <Input
        label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Waking Up"
        error={fieldErrors.title}
      />

      <Textarea
        label="Arabic text"
        rows={3}
        value={arabicText}
        onChange={(e) => setArabicText(e.target.value)}
        dir="rtl"
        error={fieldErrors.arabic_text}
      />

      <Textarea
        label="Transliteration"
        rows={3}
        value={transliteration}
        onChange={(e) => setTransliteration(e.target.value)}
        error={fieldErrors.transliteration}
      />

      <Textarea
        label="English meaning"
        rows={3}
        value={englishMeaning}
        onChange={(e) => setEnglishMeaning(e.target.value)}
        error={fieldErrors.english_meaning}
      />

      <Textarea
        label="Urdu meaning"
        rows={3}
        value={urduMeaning}
        onChange={(e) => setUrduMeaning(e.target.value)}
        dir="rtl"
        placeholder="Optional — shown to Urdu-locale users."
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Source"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          placeholder="Sahih Bukhari"
        />
        <Input
          label="Reference"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="6312 or 2:255"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Authenticity"
          value={authenticity}
          onChange={(e) => setAuthenticity(e.target.value)}
          placeholder="Sahih / Hasan"
        />
        <Input
          label="Occasion"
          value={occasion}
          onChange={(e) => setOccasion(e.target.value)}
          placeholder="Upon waking up"
        />
      </div>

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
        Inactive duas are invisible in the app. Create one inactive to draft and review it first — and use this,
        not delete, to retire a published dua.
      </p>

      <Button type="submit" disabled={isSubmitting} className="self-start">
        {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create dua"}
      </Button>
    </form>
  );
}

"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { useDailyVerseForm } from "@/hooks/daily-verse/useDailyVerseForm";
import { DailyVerse } from "@/services/daily-verse/daily-verse.types";

interface DailyVerseFormProps {
  verse: DailyVerse | null;
  onSaved: (verse: DailyVerse) => void;
}

export default function DailyVerseForm({ verse, onSaved }: DailyVerseFormProps) {
  const {
    surahNumber,
    setSurahNumber,
    verseNumber,
    setVerseNumber,
    verseEnd,
    setVerseEnd,
    surahName,
    setSurahName,
    arabic,
    setArabic,
    translation,
    setTranslation,
    transliteration,
    setTransliteration,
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
  } = useDailyVerseForm({ verse, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <div className="grid grid-cols-3 gap-3">
        <Input
          label="Surah"
          type="number"
          value={surahNumber}
          onChange={(e) => setSurahNumber(e.target.value)}
          placeholder="2"
          error={fieldErrors.surah_number}
        />
        <Input
          label="Verse"
          type="number"
          value={verseNumber}
          onChange={(e) => setVerseNumber(e.target.value)}
          placeholder="186"
          error={fieldErrors.verse_number}
        />
        <Input
          label="To verse"
          type="number"
          value={verseEnd}
          onChange={(e) => setVerseEnd(e.target.value)}
          placeholder="optional"
          error={fieldErrors.verse_end}
        />
      </div>
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Leave &quot;To verse&quot; blank for a single ayah. Set it only for a passage, e.g. 94:5-6. Each reference can
        only appear in the pool once.
      </p>

      <Input
        label="Surah name"
        value={surahName}
        onChange={(e) => setSurahName(e.target.value)}
        placeholder="Al-Baqarah"
        error={fieldErrors.surah_name}
      />

      <Textarea
        label="Arabic"
        value={arabic}
        onChange={(e) => setArabic(e.target.value)}
        dir="rtl"
        rows={3}
        placeholder="وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ"
        error={fieldErrors.arabic}
      />

      <Textarea
        label="Translation"
        value={translation}
        onChange={(e) => setTranslation(e.target.value)}
        rows={3}
        placeholder="And when My servants ask you concerning Me, indeed I am near."
        error={fieldErrors.translation}
      />
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Also used as the push notification body, trimmed to 120 characters. Lead with the part that reads well alone.
      </p>

      <Textarea
        label="Transliteration"
        value={transliteration}
        onChange={(e) => setTransliteration(e.target.value)}
        rows={2}
        placeholder="Wa itha sa-alaka 'ibadi 'anni fa-inni qarib"
        error={fieldErrors.transliteration}
      />

      <Input label="Sort order" type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Only breaks ties between verses that have never been shown. After that, the rotation always picks whichever
        active verse has gone longest without appearing.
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
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Inactive verses stay in the rotation&apos;s history but are never picked again. This is how you retire a verse
        that has already been shown — it can no longer be deleted.
      </p>

      <Button type="submit" disabled={isSubmitting} className="self-start">
        {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create verse"}
      </Button>
    </form>
  );
}

"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useRecitationForm } from "@/hooks/recitations/useRecitationForm";
import { Recitation } from "@/services/recitations/recitation.types";

interface RecitationFormProps {
  recitation: Recitation | null;
  onSaved: (recitation: Recitation) => void;
}

export default function RecitationForm({ recitation, onSaved }: RecitationFormProps) {
  const {
    surahNumber,
    setSurahNumber,
    surahName,
    setSurahName,
    surahEnglishName,
    setSurahEnglishName,
    audioUrl,
    setAudioUrl,
    durationSec,
    setDurationSec,
    versesText,
    setVersesText,
    fieldErrors,
    banner,
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = useRecitationForm({ recitation, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <Input
        label="Surah Number"
        type="number"
        min={1}
        max={114}
        value={surahNumber}
        onChange={(e) => setSurahNumber(e.target.value)}
        error={fieldErrors.surah_number}
        disabled={isEditing}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Surah Name"
          value={surahName}
          onChange={(e) => setSurahName(e.target.value)}
          error={fieldErrors.surah_name}
          dir="rtl"
        />
        <Input
          label="English Name"
          value={surahEnglishName}
          onChange={(e) => setSurahEnglishName(e.target.value)}
          error={fieldErrors.surah_english_name}
        />
      </div>

      <Input
        label="Audio URL"
        placeholder="https://…"
        value={audioUrl}
        onChange={(e) => setAudioUrl(e.target.value)}
        error={fieldErrors.audio_url}
      />

      <Input
        label="Duration (seconds)"
        type="number"
        min={0}
        value={durationSec}
        onChange={(e) => setDurationSec(e.target.value)}
        error={fieldErrors.duration_sec}
      />

      <Textarea
        label="Verses (JSON array, optional)"
        placeholder='[{"number": 1, "text": "..."}]'
        value={versesText}
        onChange={(e) => setVersesText(e.target.value)}
        error={fieldErrors.verses}
        rows={8}
        className="font-mono text-xs"
      />

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create recitation"}
        </Button>
      </div>
    </form>
  );
}

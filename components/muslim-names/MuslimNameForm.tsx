"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import RadioGroup from "@/components/ui/RadioGroup";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useMuslimNameForm } from "@/hooks/muslim-names/useMuslimNameForm";
import { MuslimName } from "@/services/muslim-names/muslim-name.types";

const GENDER_OPTIONS = [
  { label: "Male", value: "male" as const },
  { label: "Female", value: "female" as const },
];

interface MuslimNameFormProps {
  name: MuslimName | null;
  onSaved: (name: MuslimName) => void;
}

export default function MuslimNameForm({ name, onSaved }: MuslimNameFormProps) {
  const {
    englishName,
    setEnglishName,
    arabicName,
    setArabicName,
    meaning,
    setMeaning,
    gender,
    setGender,
    fieldErrors,
    banner,
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = useMuslimNameForm({ name, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <Input
        label="English Name"
        placeholder="Aabid"
        value={englishName}
        onChange={(e) => setEnglishName(e.target.value)}
        error={fieldErrors.english_name}
      />

      <Input
        label="Arabic Name"
        placeholder="عابد"
        value={arabicName}
        onChange={(e) => setArabicName(e.target.value)}
        error={fieldErrors.arabic_name}
        dir="rtl"
      />

      <Textarea
        label="Meaning"
        placeholder="Worshipper"
        value={meaning}
        onChange={(e) => setMeaning(e.target.value)}
        error={fieldErrors.meaning}
        rows={2}
      />

      <RadioGroup name="gender" label="Gender" options={GENDER_OPTIONS} value={gender} onChange={setGender} />

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create name"}
        </Button>
      </div>
    </form>
  );
}

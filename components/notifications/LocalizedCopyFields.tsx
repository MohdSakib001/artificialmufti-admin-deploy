"use client";

import Badge from "@/components/ui/Badge";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import { AppLanguage } from "@/services/languages/languages.types";
import { LocalizedText } from "@/services/notifications/notification.types";

interface LocalizedCopyFieldsProps {
  languages: AppLanguage[];
  title: LocalizedText;
  body: LocalizedText;
  onChange: (next: { title: LocalizedText; body: LocalizedText }) => void;
  titleError?: string;
  bodyError?: string;
}

/**
 * A title + body pair per active language — the one editor for notification copy,
 * shared by the ad-hoc templates and the scheduled rotations so both write the
 * same shape and enforce the same fallback rule.
 */
export default function LocalizedCopyFields({
  languages,
  title,
  body,
  onChange,
  titleError,
  bodyError,
}: LocalizedCopyFieldsProps) {
  return (
    <div className="space-y-5">
      {languages.map((language) => (
        <div key={language.code} className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs uppercase text-muted-foreground">{language.code}</span>
            <span className="text-xs text-subtle-foreground">{language.english_name}</span>
            {language.code === "en" && <Badge variant="info">Fallback</Badge>}
          </div>

          <Input
            label="Title"
            value={title[language.code] ?? ""}
            onChange={(e) => onChange({ title: { ...title, [language.code]: e.target.value }, body })}
            maxLength={80}
            dir={language.is_rtl ? "rtl" : "ltr"}
            error={language.code === "en" ? titleError : undefined}
          />
          <Textarea
            label="Body"
            rows={2}
            value={body[language.code] ?? ""}
            onChange={(e) => onChange({ title, body: { ...body, [language.code]: e.target.value } })}
            maxLength={180}
            dir={language.is_rtl ? "rtl" : "ltr"}
            error={language.code === "en" ? bodyError : undefined}
          />
        </div>
      ))}

      <p className="text-xs text-subtle-foreground">
        Kept short because the OS truncates a notification body long before any API limit does. English is
        required — every language left blank falls back to it.
      </p>
    </div>
  );
}

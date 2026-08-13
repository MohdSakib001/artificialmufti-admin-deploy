"use client";

import { FormEvent, useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import Tabs from "@/components/ui/Tabs";
import LocalizedCopyFields from "./LocalizedCopyFields";
import { useActiveLanguages } from "@/hooks/languages/useActiveLanguages";
import { useSadaqahReminders } from "@/hooks/sadaqah/useSadaqahReminders";
import { AppLanguage } from "@/services/languages/languages.types";
import { LocalizedText, ReminderSlot, SadaqahReminder } from "@/services/sadaqah/sadaqah.types";
import { formatDateTime } from "@/utils/format/date";

const SLOTS: { slot: ReminderSlot; label: string; when: string }[] = [
  { slot: "morning", label: "Morning", when: "02:30 UTC" },
  { slot: "evening", label: "Evening", when: "12:30 UTC" },
];

export default function ScheduledRemindersPanel() {
  const { reminders, isLoading, error, clearError, isSaving, save } = useSadaqahReminders();
  const { languages, isLoading: isLoadingLanguages } = useActiveLanguages();
  const [slot, setSlot] = useState<ReminderSlot>("morning");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const active = SLOTS.find((s) => s.slot === slot)!;
  const templates = reminders[slot];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-foreground">Sadaqah reminder</h2>
        <p className="text-xs text-subtle-foreground">
          Ten templates per slot, cycled one per day, so nobody reads the same sentence every morning. Copy is
          written per active language — set those in{" "}
          <span className="font-medium text-foreground">Settings → Languages</span>. Anything left blank falls
          back to English. Times are fixed UTC and tunable only by env (
          <span className="font-mono">SADAQAH_MORNING_CRON</span> /{" "}
          <span className="font-mono">SADAQAH_EVENING_CRON</span>); the whole job is off unless{" "}
          <span className="font-mono">SADAQAH_REMINDERS_ENABLED=true</span>.
        </p>
      </div>

      {error && <Alert variant="error" message={error} onDismiss={clearError} />}

      <Tabs
        items={SLOTS.map((s) => ({ value: s.slot, label: s.label }))}
        value={slot}
        onChange={(next) => {
          setSlot(next);
          setOpenIndex(null);
        }}
      />

      {isLoading || isLoadingLanguages ? (
        <Card>
          <p className="py-12 text-center text-sm text-subtle-foreground">Loading reminders…</p>
        </Card>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-subtle-foreground">Sends at {active.when}</p>

          {templates.map((template) => (
            <TemplateRow
              key={template.id}
              slot={slot}
              template={template}
              languages={languages}
              isOpen={openIndex === template.rotation_index}
              isSaving={isSaving}
              onToggle={() =>
                setOpenIndex(openIndex === template.rotation_index ? null : template.rotation_index)
              }
              onSave={save}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * One template, collapsed to its English wording until opened. Twenty expanded
 * forms at four languages each would be 160 fields on one screen.
 */
function TemplateRow({
  slot,
  template,
  languages,
  isOpen,
  isSaving,
  onToggle,
  onSave,
}: {
  slot: ReminderSlot;
  template: SadaqahReminder;
  languages: AppLanguage[];
  isOpen: boolean;
  isSaving: boolean;
  onToggle: () => void;
  onSave: (
    slot: ReminderSlot,
    rotationIndex: number,
    payload: { title: LocalizedText; body: LocalizedText }
  ) => Promise<boolean>;
}) {
  const [title, setTitle] = useState<LocalizedText>(template.title);
  const [body, setBody] = useState<LocalizedText>(template.body);
  const [saved, setSaved] = useState(false);

  // How many active languages this template has been written in — the "is anyone
  // actually translating this?" signal, visible without opening the row.
  const written = languages.filter((l) => title[l.code]?.trim() && body[l.code]?.trim()).length;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaved(false);

    // Only active languages go up; the API rejects anything else, and a code left
    // over from a language deactivated since this loaded would fail the save.
    const pick = (text: LocalizedText) =>
      Object.fromEntries(
        languages
          .map((l) => l.code)
          .filter((code) => text[code]?.trim())
          .map((code) => [code, text[code].trim()])
      );

    if (await onSave(slot, template.rotation_index, { title: pick(title), body: pick(body) })) {
      setSaved(true);
    }
  };

  return (
    <Card className="space-y-3">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 text-left cursor-pointer"
      >
        <span className="font-mono text-xs text-subtle-foreground">#{template.rotation_index + 1}</span>
        <span className="flex-1 truncate text-sm text-foreground">{template.title.en}</span>
        <Badge variant={written === languages.length ? "success" : "warning"}>
          {written}/{languages.length}
        </Badge>
      </button>

      {isOpen && (
        <form onSubmit={handleSubmit} className="space-y-4 border-t border-border pt-4">
          <LocalizedCopyFields
            languages={languages}
            title={title}
            body={body}
            onChange={(next) => {
              setTitle(next.title);
              setBody(next.body);
            }}
          />

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving…" : "Save"}
            </Button>
            {saved && <span className="text-xs text-success-foreground">Saved</span>}
            <span className="text-xs text-subtle-foreground">
              Updated {formatDateTime(template.updated_at)}
            </span>
          </div>
        </form>
      )}
    </Card>
  );
}

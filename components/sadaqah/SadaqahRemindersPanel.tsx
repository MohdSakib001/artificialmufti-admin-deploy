"use client";

import { FormEvent, useEffect, useState } from "react";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import { useSadaqahReminders } from "@/hooks/sadaqah/useSadaqahReminders";
import { ReminderSlot, SadaqahReminder } from "@/services/sadaqah/sadaqah.types";
import { formatDateTime } from "@/utils/format/date";

const SLOTS: { slot: ReminderSlot; label: string; when: string }[] = [
  { slot: "morning", label: "Morning reminder", when: "02:30 UTC" },
  { slot: "evening", label: "Evening reminder", when: "12:30 UTC" },
];

export default function SadaqahRemindersPanel() {
  const { reminders, isLoading, error, savingSlot, save } = useSadaqahReminders();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-foreground">Reminders</h2>
        <p className="text-xs text-subtle-foreground">
          What the twice-daily push says. A slot you haven&apos;t written uses the app&apos;s built-in copy —
          an empty template never means no reminder. Times are fixed UTC and tunable only by env
          (<span className="font-mono">SADAQAH_MORNING_CRON</span> /{" "}
          <span className="font-mono">SADAQAH_EVENING_CRON</span>); the whole job is off unless{" "}
          <span className="font-mono">SADAQAH_REMINDERS_ENABLED=true</span>.
        </p>
      </div>

      {error && <Alert variant="error" message={error} onDismiss={() => {}} />}

      {isLoading ? (
        <Card>
          <p className="py-12 text-center text-sm text-subtle-foreground">Loading reminders...</p>
        </Card>
      ) : (
        SLOTS.map(({ slot, label, when }) => (
          <ReminderForm
            key={slot}
            slot={slot}
            label={label}
            when={when}
            reminder={reminders[slot]}
            isSaving={savingSlot === slot}
            onSave={save}
          />
        ))
      )}
    </div>
  );
}

function ReminderForm({
  slot,
  label,
  when,
  reminder,
  isSaving,
  onSave,
}: {
  slot: ReminderSlot;
  label: string;
  when: string;
  reminder: SadaqahReminder | null;
  isSaving: boolean;
  onSave: (
    slot: ReminderSlot,
    payload: { title: string; body: string }
  ) => Promise<{ success: boolean; error: string | null }>;
}) {
  const [title, setTitle] = useState(reminder?.title ?? "");
  const [body, setBody] = useState(reminder?.body ?? "");
  const [banner, setBanner] = useState<{ variant: "success" | "error"; message: string } | null>(null);

  // The row arrives after the first render, so the fields have to catch up.
  useEffect(() => {
    setTitle(reminder?.title ?? "");
    setBody(reminder?.body ?? "");
    setBanner(null);
  }, [reminder]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    if (!title.trim() || !body.trim()) {
      setBanner({ variant: "error", message: "Title and body are both required" });
      return;
    }

    const response = await onSave(slot, { title: title.trim(), body: body.trim() });
    setBanner(
      response.success
        ? { variant: "success", message: "Saved — the next send uses this copy" }
        : { variant: "error", message: response.error ?? "Failed to save" }
    );
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">{label}</h3>
            <p className="text-xs text-subtle-foreground">Sends at {when}</p>
          </div>
          {reminder ? (
            <Badge variant="success">Custom</Badge>
          ) : (
            <Badge variant="neutral">Using default</Badge>
          )}
        </div>

        {banner && (
          <Alert variant={banner.variant} message={banner.message} onDismiss={() => setBanner(null)} />
        )}

        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />
        <Textarea label="Body" rows={2} value={body} onChange={(e) => setBody(e.target.value)} maxLength={180} />
        <p className="-mt-2.5 text-xs text-subtle-foreground">
          Kept short because the OS truncates a notification body long before any API limit does.
        </p>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={isSaving} className="self-start">
            {isSaving ? "Saving..." : "Save"}
          </Button>
          {reminder && (
            <span className="text-xs text-subtle-foreground">
              Updated {formatDateTime(reminder.updated_at)}
            </span>
          )}
        </div>
      </form>
    </Card>
  );
}

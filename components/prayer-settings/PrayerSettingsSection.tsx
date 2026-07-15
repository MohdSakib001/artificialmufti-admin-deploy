"use client";

import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import RadioGroup from "@/components/ui/RadioGroup";
import Spinner from "@/components/ui/Spinner";
import { usePrayerSettings } from "@/hooks/prayer-settings/usePrayerSettings";
import { usePrayerSettingsForm } from "@/hooks/prayer-settings/usePrayerSettingsForm";
import {
  CALC_METHOD_OPTIONS,
  MADHAB_OPTIONS,
  PRAYER_KEYS,
  PRAYER_LABELS,
  SOUND_OPTIONS,
} from "@/services/prayer-settings/prayer-settings.types";

interface PrayerSettingsSectionProps {
  userId: string;
}

export default function PrayerSettingsSection({
  userId,
}: PrayerSettingsSectionProps) {
  const { settings, isLoading, error } = usePrayerSettings(userId);
  const form = usePrayerSettingsForm({ userId, settings, onSaved: () => {} });

  return (
    <section>
      <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
        Prayer Settings
      </h3>

      {isLoading ? (
        <div className="flex items-center justify-center py-8 rounded-lg border border-border">
          <Spinner label="Loading prayer settings" />
        </div>
      ) : error ? (
        <p className="px-3 py-3 text-sm text-danger rounded-lg border border-border">
          {error}
        </p>
      ) : (
        <form
          onSubmit={form.handleSubmit}
          className="flex flex-col gap-5 rounded-lg border border-border p-4"
        >
          {form.banner && (
            <Alert
              variant={form.banner.variant}
              message={form.banner.message}
              onDismiss={form.dismissBanner}
            />
          )}

          <RadioGroup
            name="calc_method"
            label="Calculation method"
            options={CALC_METHOD_OPTIONS}
            value={form.calcMethod}
            onChange={form.setCalcMethod}
          />

          <RadioGroup
            name="madhab"
            label="Asr madhab"
            options={MADHAB_OPTIONS}
            value={form.madhab}
            onChange={form.setMadhab}
          />

          <RadioGroup
            name="sound_pref"
            label="Adhan sound"
            options={SOUND_OPTIONS}
            value={form.soundPref}
            onChange={form.setSoundPref}
          />

          <Input
            type="number"
            label="Reminder (minutes before, 0 = off)"
            min={0}
            max={60}
            value={form.reminderOffset}
            onChange={(e) => form.setReminderOffset(Number(e.target.value))}
          />

          <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={form.notificationsEnabled}
              onChange={(e) => form.setNotificationsEnabled(e.target.checked)}
              className="w-3.5 h-3.5 accent-accent"
            />
            Prayer notifications enabled
          </label>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-foreground">
              Time adjustments (minutes)
            </span>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {PRAYER_KEYS.map((p) => (
                <Input
                  key={p}
                  type="number"
                  label={PRAYER_LABELS[p]}
                  min={-60}
                  max={60}
                  value={form.offsets[p]}
                  onChange={(e) => form.setOffset(p, Number(e.target.value))}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-foreground">
              Muted prayers
            </span>
            <div className="flex flex-wrap gap-4">
              {PRAYER_KEYS.map((p) => (
                <label
                  key={p}
                  className="flex items-center gap-2 text-sm text-foreground cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={form.mute[p]}
                    onChange={(e) => form.setMuted(p, e.target.checked)}
                    className="w-3.5 h-3.5 accent-accent"
                  />
                  {PRAYER_LABELS[p]}
                </label>
              ))}
            </div>
          </div>

          <Button type="submit" disabled={form.isSubmitting}>
            {form.isSubmitting ? "Saving..." : "Save prayer settings"}
          </Button>
        </form>
      )}
    </section>
  );
}

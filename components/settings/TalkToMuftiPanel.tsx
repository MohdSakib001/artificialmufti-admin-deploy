"use client";

import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Spinner from "@/components/ui/Spinner";
import Switch from "@/components/ui/Switch";
import Textarea from "@/components/ui/Textarea";
import { useTalkToMuftiSettings } from "@/hooks/app-config/useTalkToMuftiSettings";

const VOICES = ["Charon", "Orus", "Fenrir", "Puck", "Iapetus", "Algenib", "Sadachbia", "Kore", "Aoede"];

export default function TalkToMuftiPanel() {
  const s = useTalkToMuftiSettings();
  const c = s.config;

  return (
    <div className="space-y-4">
      {s.banner && <Alert variant={s.banner.variant} message={s.banner.message} onDismiss={s.dismissBanner} />}

      <Card className="max-w-3xl space-y-5">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground">Talk to Mufti</h2>
          <p className="text-sm text-muted-foreground">
            The live voice conversation. The server locks the model, voice and persona into a one-time token per
            session, so changes here apply to the next session without an app release.
          </p>
        </div>

        {s.loading || !c ? (
          <div className="py-6">
            <Spinner label="Loading Talk to Mufti settings" />
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-6">
              <Switch checked={c.enabled} onChange={(v) => s.update("enabled", v)} label="Feature enabled" />
              <Switch
                checked={c.quranSearchEnabled}
                onChange={(v) => s.update("quranSearchEnabled", v)}
                label="Quran search grounding"
              />
              <Switch
                checked={c.thinkingEnabled}
                onChange={(v) => s.update("thinkingEnabled", v)}
                label="Model thinking (adds ~1.3s before each reply)"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                label="Free sessions / day"
                type="number"
                min={0}
                step={1}
                value={String(c.freeDailySessions)}
                onChange={(e) => s.update("freeDailySessions", Number(e.target.value))}
                error={s.errors.freeDailySessions}
              />
              <Input
                label="Paid sessions / day (empty = unlimited)"
                type="number"
                min={0}
                step={1}
                value={c.paidDailySessions === null ? "" : String(c.paidDailySessions)}
                onChange={(e) =>
                  s.update("paidDailySessions", e.target.value.trim() === "" ? null : Number(e.target.value))
                }
                error={s.errors.paidDailySessions}
              />
              <Input
                label="Max session length (seconds)"
                type="number"
                min={60}
                max={900}
                step={30}
                value={String(c.maxSessionSeconds)}
                onChange={(e) => s.update("maxSessionSeconds", Number(e.target.value))}
                error={s.errors.maxSessionSeconds}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Model"
                value={c.model}
                onChange={(e) => s.update("model", e.target.value)}
                error={s.errors.model}
              />
              <Input
                label="Voice"
                list="talk-to-mufti-voices"
                value={c.voiceName}
                onChange={(e) => s.update("voiceName", e.target.value)}
                error={s.errors.voiceName}
              />
              <datalist id="talk-to-mufti-voices">
                {VOICES.map((voice) => (
                  <option key={voice} value={voice} />
                ))}
              </datalist>
            </div>

            <Textarea
              label="Persona (system instruction)"
              rows={14}
              value={c.systemInstruction}
              onChange={(e) => s.update("systemInstruction", e.target.value)}
              error={s.errors.systemInstruction}
            />

            <Textarea
              label="Greeting prompt (sent so the Mufti speaks first; empty = waits for the user)"
              rows={3}
              value={c.greetingPrompt}
              onChange={(e) => s.update("greetingPrompt", e.target.value)}
            />

            <div className="flex items-center gap-3 pt-1">
              <Button onClick={s.save} disabled={s.isSaving || s.hasErrors || !s.isDirty}>
                {s.isSaving ? "Saving…" : "Save"}
              </Button>
              {s.isDirty && !s.isSaving && (
                <>
                  <Button variant="outline" onClick={s.reset}>
                    Discard
                  </Button>
                  <span className="text-xs text-muted-foreground">Unsaved changes</span>
                </>
              )}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

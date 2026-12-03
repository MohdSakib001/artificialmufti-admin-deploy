"use client";

import { useState } from "react";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Input from "@/components/ui/Input";
import Switch from "@/components/ui/Switch";
import Tabs from "@/components/ui/Tabs";
import Textarea from "@/components/ui/Textarea";
import { EVENT_LABELS, EmailAudience, EmailService, EmailTemplate } from "@/services/emails/email.service";

const ANNOUNCEMENT = "announcement";
const AUDIENCES: { value: EmailAudience; label: string }[] = [
  { value: "all", label: "Everyone" },
  { value: "free", label: "Free users" },
  { value: "paid", label: "Paid users" },
];

interface TemplateEditorProps {
  template: EmailTemplate | null;
  freeEvents: string[];
  onChanged: () => void;
  onClose: () => void;
}

export default function TemplateEditor({ template, freeEvents, onChanged, onClose }: TemplateEditorProps) {
  const [type, setType] = useState(template ? (EVENT_LABELS[template.key] ? template.key : ANNOUNCEMENT) : ANNOUNCEMENT);
  const [name, setName] = useState(template?.name ?? "");
  const [subject, setSubject] = useState(template?.subject ?? "");
  const [html, setHtml] = useState(template?.html ?? "");
  const [enabled, setEnabled] = useState(template?.enabled ?? false);
  const [device, setDevice] = useState<"desktop" | "phone">("desktop");
  const [audience, setAudience] = useState<EmailAudience>("all");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ variant: "success" | "error"; text: string } | null>(null);

  const automatic = type !== ANNOUNCEMENT;
  const key =
    template?.key ?? (automatic ? type : `ann_${name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 50)}`);
  const canSave = name.trim() && subject.trim() && html.trim() && key.length > 4;

  const run = async (work: () => Promise<{ success: boolean; error: string | null }>, success: string) => {
    setBusy(true);
    setMessage(null);
    const res = await work();
    setBusy(false);
    setMessage(res.success ? { variant: "success", text: success } : { variant: "error", text: res.error ?? "Something went wrong" });
    if (res.success) onChanged();
    return res.success;
  };

  const save = () => run(() => EmailService.saveTemplate(key, { name, subject, html, enabled: automatic && enabled }), "Saved");

  return (
    <div className="flex h-full flex-col gap-5">
      {message && <Alert variant={message.variant} message={message.text} onDismiss={() => setMessage(null)} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-foreground">Type</span>
          <select
            value={type}
            disabled={!!template}
            onChange={(e) => setType(e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground disabled:opacity-60"
          >
            <option value={ANNOUNCEMENT}>Announcement (sent manually)</option>
            {(template ? [template.key] : freeEvents).filter((e) => EVENT_LABELS[e]).map((e) => (
              <option key={e} value={e}>
                {EVENT_LABELS[e]}
              </option>
            ))}
          </select>
        </label>
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Welcome email" />
      </div>

      <Input label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Welcome to Artificial Mufti, {{name}}" />

      {automatic && (
        <Switch checked={enabled} onChange={setEnabled} label="Send automatically" />
      )}

      <div className="grid min-h-[480px] flex-1 gap-4 lg:grid-cols-2">
        <Textarea
          label="HTML"
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          rows={22}
          spellCheck={false}
          className="h-full font-mono text-xs"
          placeholder="Paste the email HTML. Use {{name}}, {{email}} and {{unsubscribe_url}}."
        />
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Preview</span>
            <Tabs
              items={[
                { value: "desktop", label: "Desktop" },
                { value: "phone", label: "Phone" },
              ]}
              value={device}
              onChange={setDevice}
            />
          </div>
          <div className="flex flex-1 justify-center overflow-hidden rounded-xl border border-border bg-[#F4F1EA]">
            <iframe
              title="Email preview"
              sandbox=""
              srcDoc={html}
              className="h-full min-h-[440px] bg-white"
              style={{ width: device === "phone" ? 375 : "100%" }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <Button onClick={save} disabled={!canSave || busy}>
          Save
        </Button>
        {template && (
          <Button variant="outline" onClick={() => run(() => EmailService.sendTest(template.key), "Test email sent to you")} disabled={busy}>
            Send me a test
          </Button>
        )}
        {template && !automatic && (
          <div className="ml-auto flex items-center gap-2">
            <Tabs items={AUDIENCES} value={audience} onChange={setAudience} />
            <Button onClick={() => setConfirming(true)} disabled={busy}>
              Send
            </Button>
          </div>
        )}
        {template && (
          <Button
            variant="ghost"
            className={automatic ? "ml-auto" : ""}
            onClick={() => run(() => EmailService.deleteTemplate(template.key), "Deleted").then((ok) => ok && onClose())}
            disabled={busy}
          >
            Delete
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={confirming}
        title={`Send "${name}"?`}
        message={`This emails ${AUDIENCES.find((a) => a.value === audience)?.label.toLowerCase()} who haven't unsubscribed. Anyone who already got this email is skipped.`}
        confirmLabel="Send"
        isConfirming={busy}
        onCancel={() => setConfirming(false)}
        onConfirm={async () => {
          await run(() => EmailService.broadcast(key, audience), "Queued. Emails go out over the next few minutes.");
          setConfirming(false);
        }}
      />
    </div>
  );
}

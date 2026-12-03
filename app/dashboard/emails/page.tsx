"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Drawer from "@/components/ui/Drawer";
import Table, { type Column } from "@/components/ui/Table";
import Tabs from "@/components/ui/Tabs";
import TemplateEditor from "@/components/emails/TemplateEditor";
import { EVENT_LABELS, EmailHistory, EmailSend, EmailService, EmailTemplate } from "@/services/emails/email.service";
import { formatDateTime } from "@/utils/format/date";

const VIEWS = [
  { value: "templates", label: "Templates" },
  { value: "history", label: "History" },
] as const;
type View = (typeof VIEWS)[number]["value"];

const STATUS: Record<EmailSend["status"], "success" | "warning" | "error" | "neutral" | "info"> = {
  sent: "success",
  queued: "info",
  sending: "info",
  skipped: "neutral",
  failed: "error",
};

const TEMPLATE_COLUMNS: Column<EmailTemplate>[] = [
  { key: "name", label: "Name" },
  { key: "key", label: "Sent when", render: (value) => EVENT_LABELS[value as string] ?? "Manually (announcement)" },
  {
    key: "enabled",
    label: "Status",
    render: (value, row) =>
      EVENT_LABELS[row.key] ? <Badge variant={value ? "success" : "neutral"}>{value ? "On" : "Off"}</Badge> : <Badge variant="info">Manual</Badge>,
  },
  { key: "sent_count", label: "Sent" },
  { key: "updated_at", label: "Updated", render: (value) => formatDateTime(value as string) },
];

const SEND_COLUMNS: Column<EmailSend>[] = [
  { key: "email", label: "To", render: (value) => (value as string) ?? "—" },
  { key: "template_key", label: "Email", render: (value) => EVENT_LABELS[value as string] ?? String(value) },
  {
    key: "status",
    label: "Status",
    render: (value, row) => (
      <span title={row.error ?? undefined}>
        <Badge variant={STATUS[value as EmailSend["status"]]}>{String(value)}</Badge>
      </span>
    ),
  },
  { key: "created_at", label: "Queued", render: (value) => formatDateTime(value as string) },
  { key: "sent_at", label: "Sent", render: (value) => formatDateTime(value as string | null) },
];

export default function EmailsPage() {
  return (
    <Suspense>
      <EmailsContent />
    </Suspense>
  );
}

function EmailsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const tabParam = useSearchParams().get("tab");
  const view: View = tabParam === "history" ? "history" : "templates";

  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [events, setEvents] = useState<string[]>([]);
  const [history, setHistory] = useState<EmailHistory | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<EmailTemplate | "new" | null>(null);

  const [version, setVersion] = useState(0);
  const load = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    Promise.all([EmailService.listTemplates(), EmailService.history()]).then(([t, h]) => {
      if (t.success && t.data) {
        setTemplates(t.data.templates);
        setEvents(t.data.events);
      }
      if (h.success) setHistory(h.data);
      setError(t.error ?? h.error);
    });
  }, [version]);

  const usedKeys = new Set(templates.map((t) => t.key));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Emails</h1>
          {history && (
            <p className="mt-0.5 text-sm text-muted-foreground">
              {history.sent_today} of {history.daily_limit} sent today
            </p>
          )}
        </div>
        <Button onClick={() => setEditing("new")}>New template</Button>
      </div>

      <Tabs<View>
        items={[...VIEWS]}
        value={view}
        onChange={(next) => router.replace(next === "templates" ? pathname : `${pathname}?tab=${next}`)}
      />

      {error && <Alert variant="error" message={error} onDismiss={() => setError(null)} />}

      <Card>
        {view === "templates" ? (
          <Table<EmailTemplate>
            columns={TEMPLATE_COLUMNS}
            data={templates}
            getRowKey={(row) => row.key}
            onRowClick={setEditing}
            emptyMessage="No templates yet. Add one with New template."
          />
        ) : (
          <Table<EmailSend>
            columns={SEND_COLUMNS}
            data={history?.sends ?? []}
            getRowKey={(row) => row.id}
            emptyMessage="No emails sent yet"
          />
        )}
      </Card>

      <Drawer
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "New template" : (editing?.name ?? "")}
        className="md:max-w-6xl"
      >
        {editing !== null && (
          <TemplateEditor
            key={editing === "new" ? "new" : editing.key}
            template={editing === "new" ? null : editing}
            freeEvents={events.filter((e) => !usedKeys.has(e))}
            onChanged={load}
            onClose={() => setEditing(null)}
          />
        )}
      </Drawer>
    </div>
  );
}

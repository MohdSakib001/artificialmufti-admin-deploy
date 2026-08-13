"use client";

import { useState } from "react";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import IconButton from "@/components/ui/IconButton";
import Input from "@/components/ui/Input";
import Spinner from "@/components/ui/Spinner";
import Switch from "@/components/ui/Switch";
import Table, { Column } from "@/components/ui/Table";
import { PlusIcon, TrashIcon } from "@/components/ui/icons";
import { useLanguages } from "@/hooks/languages/useLanguages";
import { AppLanguage, FALLBACK_LANGUAGE_CODE } from "@/services/languages/languages.types";

/** What the confirm dialog is currently asking about. */
type Pending = { kind: "toggle"; row: AppLanguage; next: boolean } | { kind: "delete"; row: AppLanguage };

const EMPTY_FORM = { code: "", english_name: "", native_name: "", is_rtl: false };

export default function LanguagesPanel() {
  const { languages, loading, error, clearError, create, toggle, remove } = useLanguages();

  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const canSubmit = [form.code, form.english_name, form.native_name].every((v) => v.trim().length > 0);

  const submitAdd = async () => {
    setBusy(true);
    const ok = await create({
      code: form.code.trim(),
      english_name: form.english_name.trim(),
      native_name: form.native_name.trim(),
      is_rtl: form.is_rtl,
      // Adding a language is "we intend to support this"; switching it on is
      // "the copy for it exists". Different days.
      is_active: false,
      sort_order: languages.length,
    });
    setBusy(false);
    if (ok) {
      setForm(EMPTY_FORM);
      setAdding(false);
    }
  };

  const confirmPending = async () => {
    if (!pending) return;
    setBusy(true);
    const ok =
      pending.kind === "toggle"
        ? await toggle(pending.row.code, pending.next)
        : await remove(pending.row.code);
    setBusy(false);
    if (ok) setPending(null);
  };

  const columns: Column<AppLanguage>[] = [
    { key: "code", label: "Code", render: (_v, row) => <span className="font-mono text-xs">{row.code}</span> },
    {
      key: "english_name",
      label: "Language",
      render: (_v, row) => (
        <div className="flex items-center gap-2">
          <span className="text-foreground">{row.english_name}</span>
          {row.code === FALLBACK_LANGUAGE_CODE && <Badge variant="info">Fallback</Badge>}
        </div>
      ),
    },
    {
      key: "native_name",
      label: "Native",
      render: (_v, row) => <span dir={row.is_rtl ? "rtl" : "ltr"}>{row.native_name}</span>,
    },
    { key: "is_rtl", label: "Direction", render: (_v, row) => (row.is_rtl ? "RTL" : "LTR") },
    {
      key: "is_active",
      label: "Active",
      render: (_v, row) => (
        <Switch
          checked={row.is_active}
          // The fallback can't be switched off — the API rejects it either way.
          disabled={busy || row.code === FALLBACK_LANGUAGE_CODE}
          onChange={(next) => setPending({ kind: "toggle", row, next })}
          label={`${row.is_active ? "Deactivate" : "Activate"} ${row.english_name}`}
        />
      ),
    },
    {
      key: "actions",
      label: "",
      render: (_v, row) =>
        row.code === FALLBACK_LANGUAGE_CODE ? null : (
          <IconButton
            label={`Remove ${row.english_name}`}
            variant="danger"
            disabled={busy}
            onClick={() => setPending({ kind: "delete", row })}
          >
            <TrashIcon />
          </IconButton>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      {error && <Alert variant="error" message={error} onDismiss={clearError} />}

      <Card className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-foreground">Languages</h2>
            <p className="text-sm text-muted-foreground">
              Which locales the app supports, and which are switched on. Every piece of translated content —
              notification copy included — must be written for an active language. Anything missing falls back to
              English.
            </p>
          </div>
          {!loading && !adding && (
            <Button size="sm" variant="outline" onClick={() => setAdding(true)} className="gap-1.5 whitespace-nowrap">
              <PlusIcon />
              Add language
            </Button>
          )}
        </div>

        {loading ? (
          <div className="py-6">
            <Spinner label="Loading languages" />
          </div>
        ) : (
          <>
            {adding && (
              <div className="rounded-lg border border-border bg-surface-hover p-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input
                    label="Code"
                    placeholder="bn"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                  />
                  <Input
                    label="English name"
                    placeholder="Bengali"
                    value={form.english_name}
                    onChange={(e) => setForm({ ...form, english_name: e.target.value })}
                  />
                  <Input
                    label="Native name"
                    placeholder="বাংলা"
                    value={form.native_name}
                    onChange={(e) => setForm({ ...form, native_name: e.target.value })}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    checked={form.is_rtl}
                    onChange={(next) => setForm({ ...form, is_rtl: next })}
                    label="Right-to-left script"
                  />
                  <span className="text-sm text-muted-foreground">Right-to-left script</span>
                </div>

                <p className="text-xs text-subtle-foreground">
                  The code must match the app&rsquo;s locale file exactly (
                  <span className="font-mono">src/i18n/locales/&lt;code&gt;.json</span>) — it&rsquo;s also the key
                  translated copy is stored under, and it can&rsquo;t be renamed later. New languages are added
                  inactive.
                </p>

                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={submitAdd} disabled={!canSubmit || busy}>
                    {busy ? "Adding…" : "Add"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setAdding(false)} disabled={busy}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            <Table columns={columns} data={languages} getRowKey={(row) => row.code} emptyMessage="No languages configured" />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={pending !== null}
        variant="danger"
        title={pending?.kind === "delete" ? "Remove this language?" : "Change this language?"}
        message={
          pending?.kind === "delete" ? (
            <>
              <span className="font-medium">{pending.row.english_name}</span> will be removed from the supported list.
              Copy already written in it stays in the database but stops being shown.
            </>
          ) : (
            <>
              <span className="font-medium">{pending?.row.english_name}</span> will be switched{" "}
              {pending?.next ? "on" : "off"}.
              {!pending?.next && " Its users fall back to English until it's switched back on."}
            </>
          )
        }
        confirmLabel={pending?.kind === "delete" ? "Remove" : "Confirm"}
        isConfirming={busy}
        onConfirm={confirmPending}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}

"use client";

import { FormEvent, useState } from "react";
import { KeyValuePair } from "@/components/ui/KeyValueInput";
import { useActiveLanguages } from "@/hooks/languages/useActiveLanguages";
import { NotificationService } from "@/services/notifications/notification.service";
import { LocalizedText, NotificationTemplate } from "@/services/notifications/notification.types";
import { pairsToRecord, recordToPairs } from "@/utils/format/keyValue";

interface FieldErrors {
  title?: string;
  body?: string;
  link?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UseNotificationTemplateFormOptions {
  template: NotificationTemplate | null;
  onSaved: (template: NotificationTemplate) => void;
}

/**
 * Initial state comes from `template` once, on mount — there is no effect syncing
 * it afterwards. Callers pass a `key` tied to the template id so React remounts
 * the form when a different template is opened, which is what resets it. An
 * effect doing the same job would also stomp on half-typed edits every time the
 * parent re-rendered.
 */
export function useNotificationTemplateForm({ template, onSaved }: UseNotificationTemplateFormOptions) {
  const { languages, isLoading: isLoadingLanguages } = useActiveLanguages();

  const [title, setTitle] = useState<LocalizedText>(template?.title ?? {});
  const [body, setBody] = useState<LocalizedText>(template?.body ?? {});
  const [link, setLink] = useState(template?.link ?? "");
  const [dataPairs, setDataPairs] = useState<KeyValuePair[]>(recordToPairs(template?.data));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    // English only: it is the fallback every other language resolves to, so it is
    // the one field whose absence makes a template unsendable. The rest are
    // genuinely optional — a half-translated template still works.
    const errors: FieldErrors = {};
    if (!title.en?.trim()) errors.title = "English title is required";
    if (!body.en?.trim()) errors.body = "English body is required";
    if (link.trim() && !link.trim().startsWith("artificialmufti://")) {
      errors.link = "Must start with artificialmufti://";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    // Only active languages go up; the API rejects anything else, and a code left
    // over from a language deactivated since this form opened would fail the save.
    const pick = (text: LocalizedText) =>
      Object.fromEntries(
        languages
          .map((language) => language.code)
          .filter((code) => text[code]?.trim())
          .map((code) => [code, text[code].trim()])
      );

    setIsSubmitting(true);
    const payload = {
      title: pick(title),
      body: pick(body),
      // Omitted rather than sent empty — the column is nullable and the DTO
      // rejects a blank string.
      ...(link.trim() ? { link: link.trim() } : {}),
      data: pairsToRecord(dataPairs),
    };

    const response = template
      ? await NotificationService.updateTemplate(template.id, payload)
      : await NotificationService.createTemplate(payload);

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: template ? "Notification updated" : "Notification created" });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save notification" });
    }
  };

  return {
    languages,
    isLoadingLanguages,
    title,
    body,
    setCopy: (next: { title: LocalizedText; body: LocalizedText }) => {
      setTitle(next.title);
      setBody(next.body);
    },
    link,
    setLink,
    dataPairs,
    setDataPairs,
    fieldErrors,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(template),
  };
}

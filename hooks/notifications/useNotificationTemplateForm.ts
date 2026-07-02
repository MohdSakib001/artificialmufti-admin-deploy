"use client";

import { FormEvent, useEffect, useState } from "react";
import { KeyValuePair } from "@/components/ui/KeyValueInput";
import { NotificationService } from "@/services/notifications/notification.service";
import { NotificationTemplate } from "@/services/notifications/notification.types";
import { pairsToRecord, recordToPairs } from "@/utils/format/keyValue";

interface FieldErrors {
  title?: string;
  body?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UseNotificationTemplateFormOptions {
  template: NotificationTemplate | null;
  onSaved: (template: NotificationTemplate) => void;
}

export function useNotificationTemplateForm({ template, onSaved }: UseNotificationTemplateFormOptions) {
  const [title, setTitle] = useState(template?.title ?? "");
  const [body, setBody] = useState(template?.body ?? "");
  const [dataPairs, setDataPairs] = useState<KeyValuePair[]>(recordToPairs(template?.data));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTitle(template?.title ?? "");
    setBody(template?.body ?? "");
    setDataPairs(recordToPairs(template?.data));
    setFieldErrors({});
    setBanner(null);
  }, [template]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors: FieldErrors = {};
    if (!title.trim()) errors.title = "Title is required";
    if (!body.trim()) errors.body = "Body is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    const payload = { title: title.trim(), body: body.trim(), data: pairsToRecord(dataPairs) };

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
    title,
    setTitle,
    body,
    setBody,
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

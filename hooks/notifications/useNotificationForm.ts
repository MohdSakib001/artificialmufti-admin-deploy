"use client";

import { FormEvent, useEffect, useState } from "react";
import { KeyValuePair } from "@/components/ui/KeyValueInput";
import {
  NotificationTarget,
  NotificationTemplate,
  SendNotificationPayload,
} from "@/services/notifications/notification.types";
import { pairsToRecord } from "@/utils/format/keyValue";
import { useSendNotification } from "./useSendNotification";

interface FieldErrors {
  title?: string;
  body?: string;
  userIds?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UseNotificationSendFormOptions {
  template: NotificationTemplate | null;
}

export function useNotificationForm({ template }: UseNotificationSendFormOptions) {
  const [title, setTitle] = useState(template?.title.en ?? "");
  const [body, setBody] = useState(template?.body.en ?? "");
  const [target, setTarget] = useState<NotificationTarget>("all");
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [extraData, setExtraData] = useState<KeyValuePair[]>([]);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);

  const { isLoading, sendNotification } = useSendNotification();

  useEffect(() => {
    setTitle(template?.title.en ?? "");
    setBody(template?.body.en ?? "");
    setTarget("all");
    setSelectedUserIds([]);
    setExtraData([]);
    setFieldErrors({});
    setBanner(null);
  }, [template]);

  const resetForm = () => {
    setTarget("all");
    setSelectedUserIds([]);
    setExtraData([]);
    setFieldErrors({});
    if (!template) {
      setTitle("");
      setBody("");
    }
  };

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};

    if (!template) {
      if (!title.trim()) errors.title = "Title is required";
      if (!body.trim()) errors.body = "Body is required";
    }

    if (target === "users" && selectedUserIds.length === 0) {
      errors.userIds = "Select at least one user";
    }

    return errors;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const data = pairsToRecord(extraData);

    const payload: SendNotificationPayload = template
      ? target === "all"
        ? { notification_id: template.id, target: "all", data }
        : { notification_id: template.id, target: "users", user_ids: selectedUserIds, data }
      : target === "all"
        ? { title: title.trim(), body: body.trim(), target: "all", data }
        : { title: title.trim(), body: body.trim(), target: "users", user_ids: selectedUserIds, data };

    const response = await sendNotification(payload);

    if (response.success && response.data) {
      const { successCount, failureCount } = response.data;
      setBanner({ variant: "success", message: `Sent to ${successCount} device(s) (${failureCount} failed)` });
      resetForm();
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to send notification" });
    }
  };

  return {
    title,
    setTitle,
    body,
    setBody,
    target,
    setTarget,
    selectedUserIds,
    setSelectedUserIds,
    extraData,
    setExtraData,
    fieldErrors,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting: isLoading,
    handleSubmit,
    isFromTemplate: Boolean(template),
  };
}

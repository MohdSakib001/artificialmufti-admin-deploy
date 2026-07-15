"use client";

import { FormEvent, useEffect, useState } from "react";
import { ConversationService } from "@/services/chat/conversation.service";
import { Conversation } from "@/services/chat/conversation.types";
import { isValidUuidV4 } from "@/utils/validators/uuid";

interface FieldErrors {
  user_id?: string;
  title?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UseConversationFormOptions {
  conversation: Conversation | null;
  onSaved: (conversation: Conversation) => void;
}

export function useConversationForm({ conversation, onSaved }: UseConversationFormOptions) {
  const [userId, setUserId] = useState(conversation?.user_id ?? "");
  const [title, setTitle] = useState(conversation?.title ?? "");
  const [pinned, setPinned] = useState(conversation?.pinned ?? false);
  const [summary, setSummary] = useState(conversation?.summary ?? "");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setUserId(conversation?.user_id ?? "");
    setTitle(conversation?.title ?? "");
    setPinned(conversation?.pinned ?? false);
    setSummary(conversation?.summary ?? "");
    setFieldErrors({});
    setBanner(null);
  }, [conversation]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors: FieldErrors = {};
    if (!conversation) {
      if (!userId.trim()) errors.user_id = "User ID is required";
      else if (!isValidUuidV4(userId.trim())) errors.user_id = "Must be a valid UUID";
    }
    if (!title.trim()) errors.title = "Title is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const response = conversation
      ? await ConversationService.updateConversation(conversation.id, {
          title: title.trim(),
          pinned,
          summary: summary.trim() || undefined,
        })
      : await ConversationService.createConversation({
          user_id: userId.trim(),
          title: title.trim(),
          pinned,
          summary: summary.trim() || undefined,
        });

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: conversation ? "Conversation updated" : "Conversation created" });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save conversation" });
    }
  };

  return {
    userId,
    setUserId,
    title,
    setTitle,
    pinned,
    setPinned,
    summary,
    setSummary,
    fieldErrors,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(conversation),
  };
}

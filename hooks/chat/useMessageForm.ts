"use client";

import { FormEvent, useEffect, useState } from "react";
import { MessageService } from "@/services/chat/message.service";
import { Message, MessageRole } from "@/services/chat/message.types";
import { KeyValuePair } from "@/components/ui/KeyValueInput";
import { pairsToRecord, recordToPairs } from "@/utils/format/keyValue";
import { isValidUuidV4 } from "@/utils/validators/uuid";

interface FieldErrors {
  conversation_id?: string;
  user_id?: string;
  content?: string;
  token_usage?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UseMessageFormOptions {
  message: Message | null;
  conversationId?: string;
  onSaved: (message: Message) => void;
}

export function useMessageForm({ message, conversationId, onSaved }: UseMessageFormOptions) {
  const [conversationIdField, setConversationIdField] = useState(message?.conversation_id ?? conversationId ?? "");
  const [userId, setUserId] = useState(message?.user_id ?? "");
  const [role, setRole] = useState<MessageRole>(message?.role ?? "user");
  const [content, setContent] = useState(message?.content ?? "");
  const [tokenUsage, setTokenUsage] = useState(message ? String(message.token_usage) : "0");
  const [metadataPairs, setMetadataPairs] = useState<KeyValuePair[]>(recordToPairs(message?.metadata));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setConversationIdField(message?.conversation_id ?? conversationId ?? "");
    setUserId(message?.user_id ?? "");
    setRole(message?.role ?? "user");
    setContent(message?.content ?? "");
    setTokenUsage(message ? String(message.token_usage) : "0");
    setMetadataPairs(recordToPairs(message?.metadata));
    setFieldErrors({});
    setBanner(null);
  }, [message, conversationId]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors: FieldErrors = {};
    if (!message) {
      if (!conversationIdField.trim()) errors.conversation_id = "Conversation ID is required";
      else if (!isValidUuidV4(conversationIdField.trim())) errors.conversation_id = "Must be a valid UUID";

      if (!userId.trim()) errors.user_id = "User ID is required";
      else if (!isValidUuidV4(userId.trim())) errors.user_id = "Must be a valid UUID";
    }
    if (!content.trim()) errors.content = "Content is required";
    if (tokenUsage.trim() && Number.isNaN(Number(tokenUsage))) errors.token_usage = "Must be a number";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const response = message
      ? await MessageService.updateMessage(message.id, {
          role,
          content: content.trim(),
          token_usage: tokenUsage.trim() ? Number(tokenUsage) : undefined,
          metadata: pairsToRecord(metadataPairs),
        })
      : await MessageService.createMessage({
          conversation_id: conversationIdField.trim(),
          user_id: userId.trim(),
          role,
          content: content.trim(),
          token_usage: tokenUsage.trim() ? Number(tokenUsage) : undefined,
          metadata: pairsToRecord(metadataPairs),
        });

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: message ? "Message updated" : "Message created" });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save message" });
    }
  };

  return {
    conversationIdField,
    setConversationIdField,
    isConversationIdLocked: Boolean(conversationId) && !message,
    userId,
    setUserId,
    role,
    setRole,
    content,
    setContent,
    tokenUsage,
    setTokenUsage,
    metadataPairs,
    setMetadataPairs,
    fieldErrors,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(message),
  };
}

"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import RadioGroup from "@/components/ui/RadioGroup";
import KeyValueInput from "@/components/ui/KeyValueInput";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useMessageForm } from "@/hooks/chat/useMessageForm";
import { Message } from "@/services/chat/message.types";

const ROLE_OPTIONS = [
  { label: "User", value: "user" as const },
  { label: "Assistant", value: "assistant" as const },
];

interface MessageFormProps {
  message: Message | null;
  conversationId?: string;
  onSaved: (message: Message) => void;
}

export default function MessageForm({ message, conversationId, onSaved }: MessageFormProps) {
  const {
    conversationIdField,
    setConversationIdField,
    isConversationIdLocked,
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
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = useMessageForm({ message, conversationId, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      {!isConversationIdLocked && (
        <Input
          label="Conversation ID"
          value={conversationIdField}
          onChange={(e) => setConversationIdField(e.target.value)}
          error={fieldErrors.conversation_id}
          disabled={isEditing}
          placeholder="uuid"
        />
      )}

      <Input
        label="User ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        error={fieldErrors.user_id}
        disabled={isEditing}
        placeholder="uuid"
      />

      <RadioGroup name="role" label="Role" options={ROLE_OPTIONS} value={role} onChange={setRole} />

      <Textarea
        label="Content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        error={fieldErrors.content}
        rows={6}
      />

      <Input
        label="Token usage"
        type="number"
        min={0}
        value={tokenUsage}
        onChange={(e) => setTokenUsage(e.target.value)}
        error={fieldErrors.token_usage}
      />

      <KeyValueInput label="Metadata (optional)" pairs={metadataPairs} onChange={setMetadataPairs} />

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create message"}
        </Button>
      </div>
    </form>
  );
}

"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import RadioGroup from "@/components/ui/RadioGroup";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useConversationForm } from "@/hooks/chat/useConversationForm";
import { Conversation } from "@/services/chat/conversation.types";

const PINNED_OPTIONS = [
  { label: "Not pinned", value: "no" as const },
  { label: "Pinned", value: "yes" as const },
];

interface ConversationFormProps {
  conversation: Conversation | null;
  onSaved: (conversation: Conversation) => void;
}

export default function ConversationForm({ conversation, onSaved }: ConversationFormProps) {
  const {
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
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = useConversationForm({ conversation, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <Input
        label="User ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        error={fieldErrors.user_id}
        disabled={isEditing}
        placeholder="uuid"
      />

      <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={fieldErrors.title} />

      <RadioGroup
        name="pinned"
        label="Pinned"
        options={PINNED_OPTIONS}
        value={pinned ? "yes" : "no"}
        onChange={(value) => setPinned(value === "yes")}
      />

      <Textarea
        label="Summary (optional)"
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
      />

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create conversation"}
        </Button>
      </div>
    </form>
  );
}

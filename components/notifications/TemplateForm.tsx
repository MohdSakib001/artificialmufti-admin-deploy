"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import KeyValueInput from "@/components/ui/KeyValueInput";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { useNotificationTemplateForm } from "@/hooks/notifications/useNotificationTemplateForm";
import { NotificationTemplate } from "@/services/notifications/notification.types";

interface TemplateFormProps {
  template: NotificationTemplate | null;
  onSaved: (template: NotificationTemplate) => void;
}

export default function TemplateForm({ template, onSaved }: TemplateFormProps) {
  const {
    title,
    setTitle,
    body,
    setBody,
    dataPairs,
    setDataPairs,
    fieldErrors,
    banner,
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = useNotificationTemplateForm({ template, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <Input
        label="Title"
        placeholder="Notification title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={fieldErrors.title}
      />

      <Textarea
        label="Body"
        placeholder="Notification message"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        error={fieldErrors.body}
      />

      <KeyValueInput
        label="Extra Data (optional)"
        pairs={dataPairs}
        onChange={setDataPairs}
        keyPlaceholder="screen"
        valuePlaceholder="chat"
        addLabel="Add data field"
      />

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create notification"}
        </Button>
      </div>
    </form>
  );
}

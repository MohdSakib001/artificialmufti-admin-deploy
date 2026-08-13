"use client";

import KeyValueInput from "@/components/ui/KeyValueInput";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Spinner from "@/components/ui/Spinner";
import LocalizedCopyFields from "./LocalizedCopyFields";
import { useNotificationTemplateForm } from "@/hooks/notifications/useNotificationTemplateForm";
import { NotificationTemplate } from "@/services/notifications/notification.types";

interface TemplateFormProps {
  template: NotificationTemplate | null;
  onSaved: (template: NotificationTemplate) => void;
}

export default function TemplateForm({ template, onSaved }: TemplateFormProps) {
  const {
    languages,
    isLoadingLanguages,
    title,
    body,
    setCopy,
    dataPairs,
    setDataPairs,
    fieldErrors,
    banner,
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = useNotificationTemplateForm({ template, onSaved });

  if (isLoadingLanguages) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner label="Loading languages" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <LocalizedCopyFields
        languages={languages}
        title={title}
        body={body}
        onChange={setCopy}
        titleError={fieldErrors.title}
        bodyError={fieldErrors.body}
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

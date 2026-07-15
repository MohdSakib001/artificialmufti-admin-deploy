"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import RadioGroup from "@/components/ui/RadioGroup";
import KeyValueInput from "@/components/ui/KeyValueInput";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import UserPicker from "./UserPicker";
import { useNotificationForm } from "@/hooks/notifications/useNotificationForm";
import { NotificationTemplate } from "@/services/notifications/notification.types";

const TARGET_OPTIONS = [
  { label: "All Users", value: "all" as const },
  { label: "Specific Users", value: "users" as const },
];

interface SendNotificationFormProps {
  template: NotificationTemplate | null;
}

export default function SendNotificationForm({ template }: SendNotificationFormProps) {
  const {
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
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isFromTemplate,
  } = useNotificationForm({ template });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      {isFromTemplate ? (
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">From pool</p>
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-sm text-muted-foreground mt-1">{body}</p>
        </div>
      ) : (
        <>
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
        </>
      )}

      <RadioGroup name="target" label="Target" options={TARGET_OPTIONS} value={target} onChange={setTarget} />

      {target === "users" && (
        <div>
          <span className="text-sm font-medium text-foreground">Select users</span>
          <UserPicker selectedIds={selectedUserIds} onChange={setSelectedUserIds} className="mt-1.5" />
          {fieldErrors.userIds && <p className="text-xs text-danger mt-1">{fieldErrors.userIds}</p>}
        </div>
      )}

      <KeyValueInput
        label="Extra Data (optional)"
        pairs={extraData}
        onChange={setExtraData}
        keyPlaceholder="screen"
        valuePlaceholder="chat"
        addLabel="Add data field"
      />

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Sending..." : "Send Notification"}
        </Button>
      </div>
    </form>
  );
}

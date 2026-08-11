"use client";

import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import UserSelect from "@/components/shared/UserSelect";
import { useTasbeehSessionForm } from "@/hooks/tasbeeh-sessions/useTasbeehSessionForm";
import { TasbeehSession } from "@/services/tasbeeh-sessions/tasbeeh-session.types";

interface TasbeehSessionFormProps {
  session: TasbeehSession | null;
  onSaved: (session: TasbeehSession) => void;
}

export default function TasbeehSessionForm({ session, onSaved }: TasbeehSessionFormProps) {
  const {
    userId,
    userEmail,
    handleUserSelect,
    name,
    setName,
    target,
    setTarget,
    count,
    setCount,
    cycles,
    setCycles,
    totalTaps,
    setTotalTaps,
    fieldErrors,
    banner,
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = useTasbeehSessionForm({ session, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      {isEditing ? (
        <div>
          <span className="text-sm font-medium text-foreground">User</span>
          <p className="mt-1.5 text-sm text-muted-foreground font-mono break-all">{userId}</p>
        </div>
      ) : (
        <div>
          <span className="text-sm font-medium text-foreground">User</span>
          {userId && <p className="mt-1.5 mb-1.5 text-sm text-foreground">Selected: {userEmail ?? userId}</p>}
          <UserSelect value={userId} onChange={handleUserSelect} className="mt-1.5" />
          {fieldErrors.user_id && <p className="text-xs text-danger mt-1">{fieldErrors.user_id}</p>}
        </div>
      )}

      <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} error={fieldErrors.name} />

      <Input
        label="Target"
        type="number"
        min={0}
        value={target}
        onChange={(e) => setTarget(e.target.value)}
        error={fieldErrors.target}
      />

      <div className="grid grid-cols-3 gap-3">
        <Input label="Count" type="number" min={0} placeholder="0" value={count} onChange={(e) => setCount(e.target.value)} />
        <Input
          label="Cycles"
          type="number"
          min={0}
          placeholder="0"
          value={cycles}
          onChange={(e) => setCycles(e.target.value)}
        />
        <Input
          label="Total Taps"
          type="number"
          min={0}
          placeholder="0"
          value={totalTaps}
          onChange={(e) => setTotalTaps(e.target.value)}
        />
      </div>

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create session"}
        </Button>
      </div>
    </form>
  );
}

"use client";

import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Input from "@/components/ui/Input";
import Spinner from "@/components/ui/Spinner";
import { useForceUpdateSettings } from "@/hooks/app-config/useForceUpdateSettings";

export default function ForceUpdatePanel() {
  const s = useForceUpdateSettings();

  return (
    <div className="space-y-4">
      {s.banner && <Alert variant={s.banner.variant} message={s.banner.message} onDismiss={s.dismissBanner} />}

      <Card className="max-w-xl space-y-5">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground">Force Update</h2>
          <p className="text-sm text-muted-foreground">
            The minimum <span className="font-medium text-foreground">native build</span> the app is allowed to run. Anyone
            below it is blocked at launch with an &ldquo;Update required&rdquo; screen until they update from the store.
            Set <span className="font-medium text-foreground">0</span> to disable. This is for native changes only —
            everything else ships over&nbsp;OTA.
          </p>
        </div>

        {s.loading ? (
          <div className="py-6">
            <Spinner label="Loading config" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Android — min build (versionCode)"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={s.android}
                onChange={(e) => s.setAndroid(e.target.value)}
                error={s.androidError}
              />
              <Input
                label="iOS — min build (CFBundleVersion)"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={s.ios}
                onChange={(e) => s.setIos(e.target.value)}
                error={s.iosError}
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <Button onClick={s.openConfirm} disabled={s.isSaving || s.hasErrors || !s.isDirty}>
                {s.isSaving ? "Saving…" : "Save"}
              </Button>
              {s.isDirty && !s.isSaving && <span className="text-xs text-muted-foreground">Unsaved changes</span>}
            </div>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={s.confirmOpen}
        variant="danger"
        title="Force an update?"
        message={
          <>
            Every user on <span className="font-medium">Android build &lt; {s.android || 0}</span> or{" "}
            <span className="font-medium">iOS build &lt; {s.ios || 0}</span> will be blocked at launch until they update.
            Use <span className="font-medium">0</span> to disable a platform. This can&rsquo;t be undone for users already
            in the store queue.
          </>
        }
        confirmLabel="Save & apply"
        isConfirming={s.isSaving}
        onConfirm={s.save}
        onCancel={s.closeConfirm}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import Alert from "@/components/ui/Alert";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Spinner from "@/components/ui/Spinner";
import Switch from "@/components/ui/Switch";
import { useNotificationJobs } from "@/hooks/app-config/useNotificationJobs";
import { NotificationJob } from "@/services/app-config/app-config.types";

const JOBS: { job: NotificationJob; label: string; when: string; detail: string }[] = [
  {
    job: "sadaqah",
    label: "Sadaqah reminders",
    when: "02:30 and 12:30 UTC, daily",
    detail: "Cycles the ten templates per slot. Skips anyone who turned that slot off in the app.",
  },
  {
    job: "dailyVerse",
    label: "Daily verse push",
    when: "06:00 UTC, daily",
    detail: "Announces the day's verse. The verse itself rotates whether or not this is on.",
  },
];

export default function NotificationJobsPanel() {
  const { jobs, loading, error, clearError, setJob } = useNotificationJobs();
  const [pending, setPending] = useState<NotificationJob | null>(null);
  const [busy, setBusy] = useState(false);

  const pendingJob = JOBS.find((j) => j.job === pending);

  const confirm = async () => {
    if (!pending) return;
    setBusy(true);
    const ok = await setJob(pending, true);
    setBusy(false);
    if (ok) setPending(null);
  };

  return (
    <div className="space-y-4">
      {error && <Alert variant="error" message={error} onDismiss={clearError} />}

      <Card className="max-w-xl space-y-5">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground">Notification jobs</h2>
          <p className="text-sm text-muted-foreground">
            The scheduled pushes. Off by default, and a job that has never been switched on has never sent
            anything. Turning one on starts a real fan-out to every device on the next run — copy is edited on the{" "}
            <span className="font-medium text-foreground">Notifications</span> page.
          </p>
        </div>

        {loading ? (
          <div className="py-6">
            <Spinner label="Loading job settings" />
          </div>
        ) : (
          <div className="divide-y divide-border">
            {JOBS.map(({ job, label, when, detail }) => (
              <div key={job} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-foreground">{label}</p>
                  <p className="text-xs text-subtle-foreground">{when}</p>
                  <p className="text-xs text-subtle-foreground">{detail}</p>
                </div>
                <Switch
                  checked={jobs[job]}
                  disabled={busy}
                  // Switching OFF is silence and applies immediately. Switching ON
                  // starts pushing to everyone, so that direction asks first.
                  onChange={(next) => (next ? setPending(job) : void setJob(job, false))}
                  label={`${jobs[job] ? "Disable" : "Enable"} ${label}`}
                />
              </div>
            ))}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={pending !== null}
        variant="danger"
        title="Start sending?"
        message={
          <>
            <span className="font-medium">{pendingJob?.label}</span> will push to{" "}
            <span className="font-medium">every device</span> at {pendingJob?.when.toLowerCase()}, starting with the
            next run. Check the copy on the Notifications page first — a send can&rsquo;t be recalled.
          </>
        }
        confirmLabel="Turn on"
        isConfirming={busy}
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}

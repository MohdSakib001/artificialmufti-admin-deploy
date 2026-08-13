import SadaqahEntriesPanel from "@/components/sadaqah/SadaqahEntriesPanel";

export default function SadaqahPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Sadaqah</h1>
        <p className="text-xs text-subtle-foreground">
          Reminder copy lives on the <span className="font-medium text-foreground">Notifications</span> page —
          every notification the app sends is edited in one place. Streaks and engagement live on Analytics,
          since sadaqah shares the global insights table with every other feature.
        </p>
      </div>

      <SadaqahEntriesPanel />
    </div>
  );
}

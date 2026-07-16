"use client";

import { useState } from "react";
import Tabs from "@/components/ui/Tabs";
import SadaqahEntriesPanel from "@/components/sadaqah/SadaqahEntriesPanel";
import SadaqahRemindersPanel from "@/components/sadaqah/SadaqahRemindersPanel";

type SadaqahTab = "reminders" | "entries";

export default function SadaqahPage() {
  // Reminders first: it's the only thing here an admin can actually change.
  const [tab, setTab] = useState<SadaqahTab>("reminders");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Sadaqah</h1>
        <p className="text-xs text-subtle-foreground">
          Streaks and engagement live on the Analytics page — sadaqah shares the global insights table with
          every other feature, so its numbers are there rather than duplicated here.
        </p>
      </div>

      <Tabs
        items={[
          { label: "Reminders", value: "reminders" },
          { label: "Entries", value: "entries" },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "reminders" ? <SadaqahRemindersPanel /> : <SadaqahEntriesPanel />}
    </div>
  );
}

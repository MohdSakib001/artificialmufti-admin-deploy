"use client";

import { useState } from "react";
import Tabs from "@/components/ui/Tabs";
import DailyVersesPanel from "@/components/daily-verse/DailyVersesPanel";
import DailyVerseSchedulePanel from "@/components/daily-verse/DailyVerseSchedulePanel";

type DailyVerseTab = "verses" | "schedule";

export default function DailyVersePage() {
  const [tab, setTab] = useState<DailyVerseTab>("verses");

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-foreground">Daily Verse</h1>

      <Tabs
        items={[
          { label: "Verses", value: "verses" },
          { label: "Schedule", value: "schedule" },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "verses" ? <DailyVersesPanel /> : <DailyVerseSchedulePanel />}
    </div>
  );
}

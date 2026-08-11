"use client";

import { useState } from "react";
import Tabs from "@/components/ui/Tabs";
import DuasPanel from "@/components/duas/DuasPanel";
import DuaCategoriesPanel from "@/components/duas/DuaCategoriesPanel";

type DuasTab = "duas" | "categories";

export default function DuasPage() {
  const [tab, setTab] = useState<DuasTab>("duas");

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-foreground">Dua &amp; Adhkar</h1>

      <Tabs
        items={[
          { label: "Duas", value: "duas" },
          { label: "Categories", value: "categories" },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "duas" && <DuasPanel />}
      {tab === "categories" && <DuaCategoriesPanel />}
    </div>
  );
}

"use client";

import { useState } from "react";
import Tabs from "@/components/ui/Tabs";
import PoiCategoriesPanel from "@/components/poi-categories/PoiCategoriesPanel";
import PoiIngestPanel from "@/components/poi-ingest/PoiIngestPanel";

type PoiTab = "categories" | "ingest";

export default function PoiPage() {
  const [tab, setTab] = useState<PoiTab>("categories");

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-foreground">Points of Interest</h1>

      <Tabs
        items={[
          { label: "Categories", value: "categories" },
          { label: "Ingest Area", value: "ingest" },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "categories" ? <PoiCategoriesPanel /> : <PoiIngestPanel />}
    </div>
  );
}

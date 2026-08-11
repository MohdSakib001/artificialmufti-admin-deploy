"use client";

import { useState } from "react";
import Tabs from "@/components/ui/Tabs";
import ZakaatCategoriesPanel from "@/components/zakaat/ZakaatCategoriesPanel";
import ZakaatAssetsPanel from "@/components/zakaat/ZakaatAssetsPanel";

type ZakaatTab = "categories" | "assets";

export default function ZakaatPage() {
  const [tab, setTab] = useState<ZakaatTab>("categories");

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-foreground">Zakaat</h1>

      <Tabs
        items={[
          { label: "Categories", value: "categories" },
          { label: "Assets", value: "assets" },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "categories" ? <ZakaatCategoriesPanel /> : <ZakaatAssetsPanel />}
    </div>
  );
}

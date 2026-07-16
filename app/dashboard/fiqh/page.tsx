"use client";

import { useState } from "react";
import Tabs from "@/components/ui/Tabs";
import FiqhCardsPanel from "@/components/fiqh/FiqhCardsPanel";
import FiqhCategoriesPanel from "@/components/fiqh/FiqhCategoriesPanel";
import FiqhRulingsPanel from "@/components/fiqh/FiqhRulingsPanel";

type FiqhTab = "cards" | "categories" | "rulings";

export default function FiqhPage() {
  const [tab, setTab] = useState<FiqhTab>("cards");

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-foreground">Fiqh Cards</h1>

      <Tabs
        items={[
          { label: "Cards", value: "cards" },
          { label: "Categories", value: "categories" },
          { label: "Rulings", value: "rulings" },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "cards" && <FiqhCardsPanel />}
      {tab === "categories" && <FiqhCategoriesPanel />}
      {tab === "rulings" && <FiqhRulingsPanel />}
    </div>
  );
}

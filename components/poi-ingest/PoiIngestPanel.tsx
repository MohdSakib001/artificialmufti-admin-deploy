"use client";

import Card from "@/components/ui/Card";
import Alert from "@/components/ui/Alert";
import PoiIngestForm from "@/components/poi-ingest/PoiIngestForm";
import { usePoiCategories } from "@/hooks/poi-categories/usePoiCategories";

export default function PoiIngestPanel() {
  const { categories, isLoading, error } = usePoiCategories();
  const activeCategories = categories.filter((c) => c.is_active);

  return (
    <div className="space-y-6">
      <h2 className="text-base font-semibold text-foreground">Ingest Area</h2>

      <Card className="max-w-lg">
        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}

        {isLoading ? (
          <p className="py-12 text-center text-sm text-subtle-foreground">Loading categories...</p>
        ) : (
          <PoiIngestForm activeCategories={activeCategories} />
        )}
      </Card>
    </div>
  );
}

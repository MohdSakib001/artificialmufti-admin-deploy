"use client";

import Input from "@/components/ui/Input";
import RadioGroup from "@/components/ui/RadioGroup";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { usePoiIngestForm } from "@/hooks/poi-ingest/usePoiIngestForm";
import { PoiCategory } from "@/services/poi-categories/poi-category.types";

interface PoiIngestFormProps {
  activeCategories: PoiCategory[];
}

export default function PoiIngestForm({ activeCategories }: PoiIngestFormProps) {
  const {
    category,
    setCategory,
    lat,
    setLat,
    lng,
    setLng,
    radius,
    setRadius,
    source,
    setSource,
    fieldErrors,
    banner,
    dismissBanner,
    isSubmitting,
    handleSubmit,
  } = usePoiIngestForm();

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      {activeCategories.length > 0 ? (
        <RadioGroup
          name="poi-ingest-category"
          label="Category"
          options={activeCategories.map((c) => ({ label: c.label, value: c.id }))}
          value={category}
          onChange={setCategory}
        />
      ) : (
        <p className="text-sm text-subtle-foreground">No active categories yet — create one on the Categories tab first.</p>
      )}
      {fieldErrors.category && <p className="text-xs text-danger">{fieldErrors.category}</p>}

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Latitude"
          type="number"
          step="any"
          value={lat}
          onChange={(e) => setLat(e.target.value)}
          placeholder="28.7448422"
          error={fieldErrors.lat}
        />
        <Input
          label="Longitude"
          type="number"
          step="any"
          value={lng}
          onChange={(e) => setLng(e.target.value)}
          placeholder="77.2862249"
          error={fieldErrors.lng}
        />
      </div>

      <Input
        label="Radius (meters)"
        type="number"
        value={radius}
        onChange={(e) => setRadius(e.target.value)}
      />

      <RadioGroup
        name="poi-ingest-source"
        label="Source"
        options={[
          { label: "OSM", value: "osm" },
          { label: "Google", value: "google" },
        ]}
        value={source}
        onChange={setSource}
      />

      <Button type="submit" disabled={isSubmitting || activeCategories.length === 0} className="self-start">
        {isSubmitting ? "Running..." : "Run Ingestion"}
      </Button>
    </form>
  );
}

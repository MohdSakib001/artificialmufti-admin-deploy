"use client";

import { FormEvent, useState } from "react";
import { PoiIngestService } from "@/services/poi-ingest/poi-ingest.service";
import { IngestPoisResult, PoiIngestSource } from "@/services/poi-ingest/poi-ingest.types";

interface FieldErrors {
  category?: string;
  lat?: string;
  lng?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

export function usePoiIngestForm() {
  const [category, setCategory] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [radius, setRadius] = useState("20000");
  const [source, setSource] = useState<PoiIngestSource>("osm");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const latNum = Number(lat);
    const lngNum = Number(lng);
    const errors: FieldErrors = {};
    if (!category) errors.category = "Pick a category";
    if (!lat.trim() || Number.isNaN(latNum) || latNum < -90 || latNum > 90) {
      errors.lat = "Latitude must be between -90 and 90";
    }
    if (!lng.trim() || Number.isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
      errors.lng = "Longitude must be between -180 and 180";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const response = await PoiIngestService.ingestPois({
      category,
      lat: latNum,
      lng: lngNum,
      radius: Number(radius) || undefined,
      source,
    });

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: formatResultMessage(response.data) });
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to run ingestion" });
    }
  };

  return {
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
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
  };
}

function formatResultMessage(result: IngestPoisResult): string {
  const parts = Object.entries(result)
    .filter(([, value]) => typeof value === "number")
    .map(([key, value]) => `${key}: ${value}`);
  return parts.length > 0 ? `Ingestion complete — ${parts.join(", ")}` : "Ingestion complete";
}

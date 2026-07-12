export type PoiIngestSource = "osm" | "google";

export interface IngestPoisPayload {
  category: string;
  lat: number;
  lng: number;
  radius?: number;
  source?: PoiIngestSource;
}

// The backend response shape beyond `inserted` wasn't confirmed (the source
// spec's example was garbled) — keep this loose until verified against a live call.
export interface IngestPoisResult {
  inserted: number;
  [key: string]: unknown;
}

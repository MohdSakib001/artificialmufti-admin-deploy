import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import { IngestPoisPayload, IngestPoisResult } from "./poi-ingest.types";

const POI_INGEST_URL = "/admin/pois/ingest";

export class PoiIngestService {
  static ingestPois(payload: IngestPoisPayload): Promise<ApiResponse<IngestPoisResult>> {
    return Http.post<IngestPoisPayload, IngestPoisResult>(POI_INGEST_URL, payload);
  }
}

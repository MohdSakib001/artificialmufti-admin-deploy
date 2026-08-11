import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import { FeedbackListParams, FeedbackListResult } from "./feedback.types";

const FEEDBACK_BASE_URL = "/admin/feedback";

export class FeedbackService {
  /**
   * Read-only by design — the API exposes no write route, and the table has no
   * update or delete policy. Feedback is what someone thought at a moment; being
   * able to edit it after the fact is the one thing that would make it useless to
   * read.
   */
  static listFeedback(params: FeedbackListParams): Promise<ApiResponse<FeedbackListResult>> {
    return Http.get<FeedbackListResult>(FEEDBACK_BASE_URL, { params });
  }
}

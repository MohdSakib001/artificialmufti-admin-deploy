import Http from "@/lib/http-client";
import { ApiResponse } from "@/lib/http-client/types";
import {
  CreateFlowNodePayload,
  DeleteFlowNodeResult,
  FlowNode,
  UpdateFlowNodePayload,
} from "./flow-node.types";

const FLOW_NODES_BASE_URL = "/admin/support/flow";

export class FlowNodeService {
  static listNodes(): Promise<ApiResponse<FlowNode[]>> {
    return Http.get<FlowNode[]>(FLOW_NODES_BASE_URL);
  }

  static getNode(nodeId: string): Promise<ApiResponse<FlowNode>> {
    return Http.get<FlowNode>(`${FLOW_NODES_BASE_URL}/${encodeURIComponent(nodeId)}`);
  }

  static createNode(payload: CreateFlowNodePayload): Promise<ApiResponse<FlowNode>> {
    return Http.post<CreateFlowNodePayload, FlowNode>(FLOW_NODES_BASE_URL, payload);
  }

  static updateNode(nodeId: string, payload: UpdateFlowNodePayload): Promise<ApiResponse<FlowNode>> {
    return Http.patch<UpdateFlowNodePayload, FlowNode>(
      `${FLOW_NODES_BASE_URL}/${encodeURIComponent(nodeId)}`,
      payload
    );
  }

  static activateNode(nodeId: string): Promise<ApiResponse<FlowNode>> {
    return Http.patch<Record<string, never>, FlowNode>(
      `${FLOW_NODES_BASE_URL}/${encodeURIComponent(nodeId)}/activate`,
      {}
    );
  }

  static deactivateNode(nodeId: string): Promise<ApiResponse<FlowNode>> {
    return Http.patch<Record<string, never>, FlowNode>(
      `${FLOW_NODES_BASE_URL}/${encodeURIComponent(nodeId)}/deactivate`,
      {}
    );
  }

  static deleteNode(nodeId: string): Promise<ApiResponse<DeleteFlowNodeResult>> {
    return Http.delete<DeleteFlowNodeResult>(`${FLOW_NODES_BASE_URL}/${encodeURIComponent(nodeId)}`);
  }
}

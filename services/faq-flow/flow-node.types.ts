export type FlowNodeType = "menu" | "answer";

export interface FlowNodeOption {
  label: string;
  node_id: string;
}

export interface FlowNodeCta {
  label: string;
  action: string;
  value?: string;
}

export interface FlowNode {
  node_id: string;
  parent_id: string | null;
  type: FlowNodeType;
  title: string;
  message: string;
  emoji?: string;
  options?: FlowNodeOption[];
  cta?: FlowNodeCta;
  sort_order: number;
  is_active: boolean;
}

export interface CreateFlowNodePayload {
  node_id: string;
  parent_id?: string;
  type: FlowNodeType;
  title: string;
  message: string;
  emoji?: string;
  options?: FlowNodeOption[];
  cta?: FlowNodeCta;
  sort_order?: number;
  is_active?: boolean;
}

export type UpdateFlowNodePayload = Partial<CreateFlowNodePayload>;

export interface DeleteFlowNodeResult {
  deleted: true;
  node_id: string;
}

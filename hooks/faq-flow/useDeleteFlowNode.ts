"use client";

import { useCallback, useState } from "react";
import { FlowNodeService } from "@/services/faq-flow/flow-node.service";

export function useDeleteFlowNode() {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteNode = useCallback(async (nodeId: string) => {
    setIsDeleting(true);
    const response = await FlowNodeService.deleteNode(nodeId);
    setIsDeleting(false);
    return response;
  }, []);

  return { isDeleting, deleteNode };
}

"use client";

import { useCallback, useState } from "react";
import { FlowNodeService } from "@/services/faq-flow/flow-node.service";

export function useToggleFlowNodeActive() {
  const [isToggling, setIsToggling] = useState(false);

  const setActive = useCallback(async (nodeId: string, active: boolean) => {
    setIsToggling(true);
    const response = active ? await FlowNodeService.activateNode(nodeId) : await FlowNodeService.deactivateNode(nodeId);
    setIsToggling(false);
    return response;
  }, []);

  return { isToggling, setActive };
}

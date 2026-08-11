"use client";

import { useCallback, useEffect, useState } from "react";
import { FlowNodeService } from "@/services/faq-flow/flow-node.service";
import { FlowNode } from "@/services/faq-flow/flow-node.types";

export function useFlowNodes() {
  const [nodes, setNodes] = useState<FlowNode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    FlowNodeService.listNodes().then((response) => {
      if (cancelled) return;

      if (response.success && response.data) {
        setNodes(response.data);
      } else {
        setNodes([]);
        setError(response.error ?? "Failed to load flow nodes");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  // Mutations merge the server's response directly into local state instead of
  // triggering a full reload() — refetching right after a write can race the write
  // itself (e.g. a lagging read replica/cache) and momentarily show stale data.
  const addNode = useCallback((created: FlowNode) => {
    setNodes((current) => [...current, created]);
  }, []);

  const replaceNode = useCallback((updated: FlowNode) => {
    setNodes((current) => current.map((n) => (n.node_id === updated.node_id ? updated : n)));
  }, []);

  const removeNode = useCallback((nodeId: string) => {
    setNodes((current) => current.filter((n) => n.node_id !== nodeId));
  }, []);

  return {
    nodes,
    isLoading,
    error,
    reload: useCallback(() => setReloadToken((t) => t + 1), []),
    addNode,
    replaceNode,
    removeNode,
  };
}

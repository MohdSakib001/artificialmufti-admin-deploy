import { FlowNode } from "@/services/faq-flow/flow-node.types";

export interface FlowNodeTreeItem {
  node: FlowNode;
  children: FlowNodeTreeItem[];
}

const bySortOrder = (a: FlowNode, b: FlowNode) => a.sort_order - b.sort_order;

// Nodes whose parent_id points at a node that no longer exists (e.g. the parent was deleted,
// which this API does not cascade) are surfaced separately instead of silently dropped.
export function buildFlowNodeTree(nodes: FlowNode[]): { roots: FlowNodeTreeItem[]; orphans: FlowNodeTreeItem[] } {
  const byId = new Map(nodes.map((n) => [n.node_id, n]));
  const childrenByParent = new Map<string, FlowNode[]>();
  const rootNodes: FlowNode[] = [];
  const orphanNodes: FlowNode[] = [];

  for (const node of nodes) {
    if (!node.parent_id) {
      rootNodes.push(node);
    } else if (byId.has(node.parent_id)) {
      const siblings = childrenByParent.get(node.parent_id) ?? [];
      siblings.push(node);
      childrenByParent.set(node.parent_id, siblings);
    } else {
      orphanNodes.push(node);
    }
  }

  // `visited` guards against a cyclical parent_id chain (e.g. a bad manual edit) recursing forever.
  function build(node: FlowNode, visited: Set<string>): FlowNodeTreeItem {
    const children = (childrenByParent.get(node.node_id) ?? [])
      .filter((child) => !visited.has(child.node_id))
      .sort(bySortOrder);

    return {
      node,
      children: children.map((child) => build(child, new Set(visited).add(child.node_id))),
    };
  }

  return {
    roots: rootNodes.sort(bySortOrder).map((node) => build(node, new Set([node.node_id]))),
    orphans: orphanNodes.sort(bySortOrder).map((node) => build(node, new Set([node.node_id]))),
  };
}

export function getDescendantIds(nodes: FlowNode[], nodeId: string): string[] {
  const childrenByParent = new Map<string, string[]>();
  for (const node of nodes) {
    if (node.parent_id) {
      const siblings = childrenByParent.get(node.parent_id) ?? [];
      siblings.push(node.node_id);
      childrenByParent.set(node.parent_id, siblings);
    }
  }

  const descendants: string[] = [];
  const seen = new Set<string>();
  const stack = [...(childrenByParent.get(nodeId) ?? [])];

  while (stack.length > 0) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    descendants.push(id);
    stack.push(...(childrenByParent.get(id) ?? []));
  }

  return descendants;
}

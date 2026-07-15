"use client";

import { ReactNode, useState } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import CopyButton from "@/components/ui/CopyButton";
import { TrashIcon, PlusIcon, ChevronRightIcon } from "@/components/ui/icons";
import { FlowNode } from "@/services/faq-flow/flow-node.types";
import { buildFlowNodeTree, FlowNodeTreeItem } from "@/utils/faq-flow/flowNodeTree";

interface FlowNodeTreeProps {
  nodes: FlowNode[];
  searchTerm: string;
  emptyMessage: string;
  onEdit: (node: FlowNode) => void;
  onAddChild: (parentId: string) => void;
  onToggleActive: (node: FlowNode) => void;
  onDelete: (node: FlowNode) => void;
  isToggling: boolean;
  isDeleting: boolean;
}

export default function FlowNodeTree({
  nodes,
  searchTerm,
  emptyMessage,
  onEdit,
  onAddChild,
  onToggleActive,
  onDelete,
  isToggling,
  isDeleting,
}: FlowNodeTreeProps) {
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  const toggleCollapsed = (nodeId: string) => {
    setCollapsedIds((current) => {
      const next = new Set(current);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  };

  const renderActions = (node: FlowNode) => (
    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
      <IconButton label="Add child node" onClick={() => onAddChild(node.node_id)}>
        <PlusIcon />
      </IconButton>
      <Button type="button" variant="outline" size="sm" onClick={() => onToggleActive(node)} disabled={isToggling}>
        {node.is_active ? "Deactivate" : "Activate"}
      </Button>
      <IconButton label="Delete node" variant="danger" onClick={() => onDelete(node)} disabled={isDeleting}>
        <TrashIcon />
      </IconButton>
    </div>
  );

  const renderRow = (node: FlowNode, depth: number, hasChildren: boolean, subtitle?: string) => {
    const isCollapsed = collapsedIds.has(node.node_id);
    return (
      <div
        key={node.node_id}
        role="button"
        tabIndex={0}
        onClick={() => onEdit(node)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onEdit(node);
          }
        }}
        className="flex items-center gap-2 py-2 pr-2 rounded-lg hover:bg-surface-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        style={{ paddingLeft: depth * 24 }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleCollapsed(node.node_id);
            }}
            aria-label={isCollapsed ? "Expand children" : "Collapse children"}
            className="shrink-0 p-0.5 text-subtle-foreground hover:text-foreground transition-colors"
          >
            <ChevronRightIcon className={`w-4 h-4 transition-transform ${isCollapsed ? "" : "rotate-90"}`} />
          </button>
        ) : (
          <span className="w-5 shrink-0" aria-hidden="true" />
        )}

        <span className="shrink-0" aria-hidden="true">
          {node.emoji || (node.type === "menu" ? "📁" : "📄")}
        </span>

        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-foreground whitespace-nowrap">{node.title}</span>
            <span className="inline-flex items-center gap-0.5 text-xs text-subtle-foreground font-mono whitespace-nowrap">
              {node.node_id}
              <CopyButton value={node.node_id} label="Copy node ID" />
            </span>
            <Badge variant="neutral">{node.type}</Badge>
            <Badge variant={node.is_active ? "success" : "neutral"}>{node.is_active ? "Active" : "Inactive"}</Badge>
          </div>
          {subtitle && <p className="text-xs text-subtle-foreground mt-0.5 whitespace-nowrap">{subtitle}</p>}
        </div>

        {renderActions(node)}
      </div>
    );
  };

  const renderTreeItem = (item: FlowNodeTreeItem, depth: number): ReactNode => {
    const isCollapsed = collapsedIds.has(item.node.node_id);
    return (
      <div key={item.node.node_id}>
        {renderRow(item.node, depth, item.children.length > 0)}
        {item.children.length > 0 && !isCollapsed && item.children.map((child) => renderTreeItem(child, depth + 1))}
      </div>
    );
  };

  const term = searchTerm.trim().toLowerCase();

  if (term) {
    const matches = nodes
      .filter((node) => node.node_id.toLowerCase().includes(term) || node.title.toLowerCase().includes(term))
      .sort((a, b) => a.sort_order - b.sort_order);

    if (matches.length === 0) {
      return <p className="py-12 text-center text-sm text-subtle-foreground">{emptyMessage}</p>;
    }

    return (
      <div className="overflow-x-auto">
        <div className="flex flex-col divide-y divide-border w-max min-w-full">
          {matches.map((node) => {
            const parent = nodes.find((n) => n.node_id === node.parent_id);
            const subtitle = !node.parent_id
              ? "Root node"
              : `Parent: ${parent ? `${parent.title} (${parent.node_id})` : `${node.parent_id} (not found)`}`;
            return renderRow(node, 0, false, subtitle);
          })}
        </div>
      </div>
    );
  }

  const { roots, orphans } = buildFlowNodeTree(nodes);

  if (roots.length === 0 && orphans.length === 0) {
    return <p className="py-12 text-center text-sm text-subtle-foreground">{emptyMessage}</p>;
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex flex-col divide-y divide-border w-max min-w-full">
        {roots.map((item) => renderTreeItem(item, 0))}

        {orphans.length > 0 && (
          <div className="pt-3">
            <p className="px-2 pb-2 text-xs font-medium text-danger uppercase tracking-wide whitespace-nowrap">
              Orphaned (parent node not found)
            </p>
            {orphans.map((item) => renderTreeItem(item, 0))}
          </div>
        )}
      </div>
    </div>
  );
}

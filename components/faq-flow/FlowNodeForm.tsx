"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import RadioGroup from "@/components/ui/RadioGroup";
import CopyButton from "@/components/ui/CopyButton";
import NodeSelect from "./NodeSelect";
import FlowNodeOptionsEditor from "./FlowNodeOptionsEditor";
import { useFlowNodeForm } from "@/hooks/faq-flow/useFlowNodeForm";
import { FlowNode } from "@/services/faq-flow/flow-node.types";
import { getDescendantIds } from "@/utils/faq-flow/flowNodeTree";

interface FlowNodeFormProps {
  node: FlowNode | null;
  allNodes: FlowNode[];
  initialParentId?: string;
  onSaved: (node: FlowNode) => void;
}

export default function FlowNodeForm({ node, allNodes, initialParentId, onSaved }: FlowNodeFormProps) {
  const {
    nodeId,
    setNodeId,
    parentId,
    setParentId,
    type,
    setType,
    title,
    setTitle,
    message,
    setMessage,
    emoji,
    setEmoji,
    options,
    setOptions,
    hasCta,
    setHasCta,
    ctaLabel,
    setCtaLabel,
    ctaAction,
    setCtaAction,
    ctaTargetMode,
    setCtaTargetMode,
    ctaValue,
    setCtaValue,
    sortOrder,
    setSortOrder,
    isActive,
    setIsActive,
    fieldErrors,
    banner,
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
  } = useFlowNodeForm({ node, initialParentId, onSaved });

  // A node can't be its own parent, and can't be parented under one of its own descendants
  // (that would create a cycle the tree view can't render or recover from).
  const selfAndDescendants = node ? [node.node_id, ...getDescendantIds(allNodes, node.node_id)] : [];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      {isEditing ? (
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground">Node ID</span>
          <div className="flex items-center gap-2">
            <Input value={nodeId} disabled className="opacity-60" />
            <CopyButton value={nodeId} label="Copy node ID" className="shrink-0" />
          </div>
        </div>
      ) : (
        <Input
          label="Node ID"
          value={nodeId}
          onChange={(e) => setNodeId(e.target.value)}
          error={fieldErrors.node_id}
        />
      )}

      <NodeSelect
        label="Parent node (optional — leave blank for a root node)"
        nodes={allNodes}
        value={parentId}
        onChange={setParentId}
        excludeIds={selfAndDescendants}
        noneLabel="— None (root node) —"
      />

      <RadioGroup
        name="node-type"
        label="Type"
        value={type}
        onChange={setType}
        options={[
          { label: "Menu", value: "menu" },
          { label: "Answer", value: "answer" },
        ]}
      />

      <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={fieldErrors.title} />

      <Textarea
        label="Message"
        rows={5}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        error={fieldErrors.message}
      />

      <Input label="Emoji (optional)" value={emoji} onChange={(e) => setEmoji(e.target.value)} />

      {type === "menu" && (
        <FlowNodeOptionsEditor
          label="Options (optional)"
          options={options}
          onChange={setOptions}
          nodes={allNodes}
          excludeIds={node ? [node.node_id] : []}
        />
      )}

      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={hasCta}
            onChange={(e) => setHasCta(e.target.checked)}
            className="w-3.5 h-3.5 accent-accent"
          />
          Add call-to-action button
        </label>

        {hasCta && (
          <div className="flex flex-col gap-3 rounded-lg border border-border p-3">
            <div className="grid grid-cols-2 gap-3">
              <Input label="CTA label" value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} />
              <Input label="CTA action" value={ctaAction} onChange={(e) => setCtaAction(e.target.value)} />
            </div>

            <RadioGroup
              name="cta-target-mode"
              label="CTA value"
              value={ctaTargetMode}
              onChange={(mode) => {
                setCtaTargetMode(mode);
                setCtaValue("");
              }}
              options={[
                { label: "Link to node", value: "node" },
                { label: "Custom value", value: "custom" },
              ]}
            />

            {ctaTargetMode === "node" ? (
              <NodeSelect
                nodes={allNodes}
                value={ctaValue}
                onChange={setCtaValue}
                excludeIds={node ? [node.node_id] : []}
                noneLabel="— Select target node —"
              />
            ) : (
              <Input
                placeholder="Custom CTA value"
                value={ctaValue}
                onChange={(e) => setCtaValue(e.target.value)}
              />
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 items-end">
        <Input
          label="Sort order"
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        />
        <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer pb-2">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-3.5 h-3.5 accent-accent"
          />
          Active
        </label>
      </div>

      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create node"}
        </Button>
      </div>
    </form>
  );
}

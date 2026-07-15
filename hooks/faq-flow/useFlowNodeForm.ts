"use client";

import { FormEvent, useEffect, useState } from "react";
import { FlowNodeService } from "@/services/faq-flow/flow-node.service";
import { CreateFlowNodePayload, FlowNode, FlowNodeOption, FlowNodeType } from "@/services/faq-flow/flow-node.types";

interface FieldErrors {
  node_id?: string;
  title?: string;
  message?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

type CtaTargetMode = "node" | "custom";

interface UseFlowNodeFormOptions {
  node: FlowNode | null;
  initialParentId?: string;
  onSaved: (node: FlowNode) => void;
}

export function useFlowNodeForm({ node, initialParentId, onSaved }: UseFlowNodeFormOptions) {
  const [nodeId, setNodeId] = useState(node?.node_id ?? "");
  const [parentId, setParentId] = useState(node?.parent_id ?? initialParentId ?? "");
  const [type, setType] = useState<FlowNodeType>(node?.type ?? "menu");
  const [title, setTitle] = useState(node?.title ?? "");
  const [message, setMessage] = useState(node?.message ?? "");
  const [emoji, setEmoji] = useState(node?.emoji ?? "");
  const [options, setOptions] = useState<FlowNodeOption[]>(node?.options ?? []);
  const [hasCta, setHasCta] = useState(Boolean(node?.cta));
  const [ctaLabel, setCtaLabel] = useState(node?.cta?.label ?? "");
  const [ctaAction, setCtaAction] = useState(node?.cta?.action ?? "");
  const [ctaTargetMode, setCtaTargetMode] = useState<CtaTargetMode>(node?.cta?.value ? "node" : "custom");
  const [ctaValue, setCtaValue] = useState(node?.cta?.value ?? "");
  const [sortOrder, setSortOrder] = useState(String(node?.sort_order ?? 0));
  const [isActive, setIsActive] = useState(node?.is_active ?? true);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setNodeId(node?.node_id ?? "");
    setParentId(node?.parent_id ?? initialParentId ?? "");
    setType(node?.type ?? "menu");
    setTitle(node?.title ?? "");
    setMessage(node?.message ?? "");
    setEmoji(node?.emoji ?? "");
    setOptions(node?.options ?? []);
    setHasCta(Boolean(node?.cta));
    setCtaLabel(node?.cta?.label ?? "");
    setCtaAction(node?.cta?.action ?? "");
    setCtaTargetMode(node?.cta?.value ? "node" : "custom");
    setCtaValue(node?.cta?.value ?? "");
    setSortOrder(String(node?.sort_order ?? 0));
    setIsActive(node?.is_active ?? true);
    setFieldErrors({});
    setBanner(null);
  }, [node, initialParentId]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors: FieldErrors = {};
    if (!nodeId.trim()) errors.node_id = "Node ID is required";
    if (!title.trim()) errors.title = "Title is required";
    if (!message.trim()) errors.message = "Message is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const cleanOptions = options.filter((option) => option.label.trim() || option.node_id.trim());

    const payload: CreateFlowNodePayload = {
      node_id: nodeId.trim(),
      parent_id: parentId.trim() || undefined,
      type,
      title: title.trim(),
      message,
      emoji: emoji.trim() || undefined,
      options: type === "menu" && cleanOptions.length > 0 ? cleanOptions : undefined,
      cta: hasCta ? { label: ctaLabel.trim(), action: ctaAction.trim(), value: ctaValue.trim() || undefined } : undefined,
      sort_order: Number(sortOrder) || 0,
      is_active: isActive,
    };

    const response = node
      ? await FlowNodeService.updateNode(node.node_id, payload)
      : await FlowNodeService.createNode(payload);

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: node ? "Node updated" : "Node created" });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save node" });
    }
  };

  return {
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
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(node),
  };
}

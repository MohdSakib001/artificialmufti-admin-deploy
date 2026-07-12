"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Drawer from "@/components/ui/Drawer";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import FlowNodeForm from "@/components/faq-flow/FlowNodeForm";
import FlowNodeTree from "@/components/faq-flow/FlowNodeTree";
import { useFlowNodes } from "@/hooks/faq-flow/useFlowNodes";
import { useDeleteFlowNode } from "@/hooks/faq-flow/useDeleteFlowNode";
import { useToggleFlowNodeActive } from "@/hooks/faq-flow/useToggleFlowNodeActive";
import { FlowNode } from "@/services/faq-flow/flow-node.types";

type DrawerState = { mode: "create"; parentId?: string } | { mode: "edit"; node: FlowNode } | null;

export default function FaqFlowPage() {
  const { nodes, isLoading, error, addNode, replaceNode, removeNode } = useFlowNodes();
  const [search, setSearch] = useState("");

  const [drawer, setDrawer] = useState<DrawerState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<FlowNode | null>(null);
  const { isDeleting, deleteNode } = useDeleteFlowNode();
  const { isToggling, setActive } = useToggleFlowNodeActive();

  const closeDrawer = () => setDrawer(null);

  const childrenOf = (nodeId: string) => nodes.filter((n) => n.parent_id === nodeId);
  const linkedFrom = (nodeId: string) =>
    nodes.filter(
      (n) => n.node_id !== nodeId && (n.options?.some((option) => option.node_id === nodeId) || n.cta?.value === nodeId)
    );

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    setDeleteError(null);
    const response = await deleteNode(pendingDelete.node_id);
    if (response.success) {
      removeNode(pendingDelete.node_id);
    } else {
      setDeleteError(response.error ?? "Failed to delete node");
    }
    setPendingDelete(null);
  };

  const toggleActive = async (node: FlowNode) => {
    setToggleError(null);
    const response = await setActive(node.node_id, !node.is_active);
    if (response.success && response.data) {
      replaceNode(response.data);
    } else {
      setToggleError(response.error ?? "Failed to update node");
    }
  };

  const pendingChildren = pendingDelete ? childrenOf(pendingDelete.node_id) : [];
  const pendingLinkedFrom = pendingDelete ? linkedFrom(pendingDelete.node_id) : [];
  const hasDanglingWarning = pendingChildren.length > 0 || pendingLinkedFrom.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-foreground">FAQ Flow</h1>
        <Button type="button" onClick={() => setDrawer({ mode: "create" })}>
          + New Node
        </Button>
      </div>

      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 max-w-sm">
            <label htmlFor="flow-node-search" className="sr-only">
              Search nodes by ID or title
            </label>
            <Input
              id="flow-node-search"
              type="search"
              placeholder="Search by node ID or title…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && <Alert variant="error" message={error} onDismiss={() => {}} className="mb-4" />}
        {deleteError && (
          <Alert variant="error" message={deleteError} onDismiss={() => setDeleteError(null)} className="mb-4" />
        )}
        {toggleError && (
          <Alert variant="error" message={toggleError} onDismiss={() => setToggleError(null)} className="mb-4" />
        )}

        <div aria-busy={isLoading} aria-live="polite">
          {isLoading ? (
            <p className="py-12 text-center text-sm text-subtle-foreground">Loading nodes…</p>
          ) : (
            <FlowNodeTree
              nodes={nodes}
              searchTerm={search}
              emptyMessage={search.trim() ? "No nodes match your search" : "No flow nodes found"}
              onEdit={(node) => setDrawer({ mode: "edit", node })}
              onAddChild={(parentId) => setDrawer({ mode: "create", parentId })}
              onToggleActive={toggleActive}
              onDelete={setPendingDelete}
              isToggling={isToggling}
              isDeleting={isDeleting}
            />
          )}
        </div>
      </Card>

      <Drawer
        open={drawer?.mode === "create"}
        onClose={closeDrawer}
        title={drawer?.mode === "create" && drawer.parentId ? "New Child Node" : "New Flow Node"}
      >
        {drawer?.mode === "create" && (
          <FlowNodeForm
            node={null}
            allNodes={nodes}
            initialParentId={drawer.parentId}
            onSaved={(created) => {
              closeDrawer();
              addNode(created);
            }}
          />
        )}
      </Drawer>

      <Drawer open={drawer?.mode === "edit"} onClose={closeDrawer} title="Edit Flow Node">
        {drawer?.mode === "edit" && (
          <FlowNodeForm
            node={drawer.node}
            allNodes={nodes}
            onSaved={(updated) => {
              closeDrawer();
              replaceNode(updated);
            }}
          />
        )}
      </Drawer>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete flow node"
        message={
          <div className="flex flex-col gap-2">
            <p>{`Delete "${pendingDelete?.node_id}"? This cannot be undone.`}</p>
            {pendingChildren.length > 0 && (
              <p className="text-danger">
                {`It has ${pendingChildren.length} child node${pendingChildren.length > 1 ? "s" : ""} (${pendingChildren
                  .map((n) => n.node_id)
                  .join(", ")}) that will become orphaned.`}
              </p>
            )}
            {pendingLinkedFrom.length > 0 && (
              <p className="text-danger">
                {`It is referenced by: ${pendingLinkedFrom.map((n) => n.node_id).join(", ")}. Those links will become dangling.`}
              </p>
            )}
            {hasDanglingWarning && <p>Consider re-pointing those references first.</p>}
          </div>
        }
        confirmLabel="Delete"
        variant="danger"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

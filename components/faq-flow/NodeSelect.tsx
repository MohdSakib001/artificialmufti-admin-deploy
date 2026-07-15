import { FlowNode } from "@/services/faq-flow/flow-node.types";

interface NodeSelectProps {
  label?: string;
  nodes: FlowNode[];
  value: string;
  onChange: (value: string) => void;
  excludeIds?: string[];
  noneLabel?: string;
  className?: string;
}

export default function NodeSelect({
  label,
  nodes,
  value,
  onChange,
  excludeIds = [],
  noneLabel = "— None —",
  className = "",
}: NodeSelectProps) {
  const options = nodes
    .filter((node) => !excludeIds.includes(node.node_id))
    .sort((a, b) => a.title.localeCompare(b.title));

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <span className="text-sm font-medium text-foreground">{label}</span>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-border-strong px-3 py-2 text-sm text-foreground bg-surface focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
      >
        <option value="">{noneLabel}</option>
        {options.map((node) => (
          <option key={node.node_id} value={node.node_id}>
            {node.title} ({node.node_id})
          </option>
        ))}
      </select>
    </div>
  );
}

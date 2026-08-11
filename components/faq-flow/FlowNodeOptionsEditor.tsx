import Button from "@/components/ui/Button";
import NodeSelect from "./NodeSelect";
import { FlowNode, FlowNodeOption } from "@/services/faq-flow/flow-node.types";

interface FlowNodeOptionsEditorProps {
  label?: string;
  options: FlowNodeOption[];
  onChange: (options: FlowNodeOption[]) => void;
  nodes: FlowNode[];
  excludeIds?: string[];
  className?: string;
}

export default function FlowNodeOptionsEditor({
  label,
  options,
  onChange,
  nodes,
  excludeIds = [],
  className = "",
}: FlowNodeOptionsEditorProps) {
  const updateOption = (index: number, field: keyof FlowNodeOption, value: string) => {
    onChange(options.map((option, i) => (i === index ? { ...option, [field]: value } : option)));
  };

  const removeOption = (index: number) => {
    onChange(options.filter((_, i) => i !== index));
  };

  const addOption = () => {
    onChange([...options, { label: "", node_id: "" }]);
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <span className="text-sm font-medium text-foreground">{label}</span>}

      <div className="flex flex-col gap-2">
        {options.map((option, index) => (
          <div key={index} className="flex items-end gap-2">
            <input
              value={option.label}
              onChange={(e) => updateOption(index, "label", e.target.value)}
              placeholder="Option label"
              className="w-1/3 rounded-lg border border-border-strong px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground bg-surface focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <NodeSelect
              nodes={nodes}
              value={option.node_id}
              onChange={(value) => updateOption(index, "node_id", value)}
              excludeIds={excludeIds}
              noneLabel="— Select target node —"
              className="flex-1"
            />
            <button
              type="button"
              onClick={() => removeOption(index)}
              aria-label="Remove option"
              className="shrink-0 rounded-md p-2 text-subtle-foreground hover:bg-surface-hover hover:text-danger transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      <Button type="button" variant="outline" size="sm" onClick={addOption} className="self-start mt-1">
        + Add option
      </Button>
    </div>
  );
}

import Button from "./Button";

export interface KeyValuePair {
  key: string;
  value: string;
}

interface KeyValueInputProps {
  label?: string;
  pairs: KeyValuePair[];
  onChange: (pairs: KeyValuePair[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  addLabel?: string;
  className?: string;
}

export default function KeyValueInput({
  label,
  pairs,
  onChange,
  keyPlaceholder = "key",
  valuePlaceholder = "value",
  addLabel = "Add field",
  className = "",
}: KeyValueInputProps) {
  const updatePair = (index: number, field: keyof KeyValuePair, fieldValue: string) => {
    onChange(pairs.map((pair, i) => (i === index ? { ...pair, [field]: fieldValue } : pair)));
  };

  const removePair = (index: number) => {
    onChange(pairs.filter((_, i) => i !== index));
  };

  const addPair = () => {
    onChange([...pairs, { key: "", value: "" }]);
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <span className="text-sm font-medium text-foreground">{label}</span>}

      <div className="flex flex-col gap-2">
        {pairs.map((pair, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              value={pair.key}
              onChange={(e) => updatePair(index, "key", e.target.value)}
              placeholder={keyPlaceholder}
              className="w-1/3 rounded-lg border border-border-strong px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground bg-surface focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <input
              value={pair.value}
              onChange={(e) => updatePair(index, "value", e.target.value)}
              placeholder={valuePlaceholder}
              className="flex-1 rounded-lg border border-border-strong px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground bg-surface focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <button
              type="button"
              onClick={() => removePair(index)}
              aria-label="Remove field"
              className="shrink-0 rounded-md p-2 text-subtle-foreground hover:bg-surface-hover hover:text-danger transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      <Button type="button" variant="outline" size="sm" onClick={addPair} className="self-start mt-1">
        + {addLabel}
      </Button>
    </div>
  );
}

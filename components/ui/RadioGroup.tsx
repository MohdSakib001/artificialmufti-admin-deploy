interface RadioOption<T extends string> {
  label: string;
  value: T;
}

interface RadioGroupProps<T extends string> {
  name: string;
  label?: string;
  options: RadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export default function RadioGroup<T extends string>({
  name,
  label,
  options,
  value,
  onChange,
  className = "",
}: RadioGroupProps<T>) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && <span className="text-sm font-medium text-foreground">{label}</span>}
      <div className="flex flex-wrap gap-3">
        {options.map((option) => {
          const checked = option.value === value;
          return (
            <label
              key={option.value}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors ${
                checked
                  ? "border-foreground bg-surface-selected text-foreground"
                  : "border-border-strong text-muted-foreground hover:bg-surface-hover"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="w-3.5 h-3.5 accent-accent"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </div>
  );
}

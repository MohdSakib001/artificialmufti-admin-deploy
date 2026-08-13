"use client";

interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  /** Required — the switch renders no visible text of its own. */
  label: string;
  disabled?: boolean;
  className?: string;
}

/**
 * A bare on/off control. It reports the intended value and nothing else — whether
 * flipping it confirms first, saves immediately, or does neither is the caller's
 * decision, so this stays free of any pending/optimistic state.
 */
export default function Switch({ checked, onChange, label, disabled = false, className = "" }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed ${
        checked ? "bg-accent" : "bg-surface-selected ring-1 ring-inset ring-border-strong"
      } ${className}`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-[1.125rem]" : "translate-x-[0.1875rem]"
        }`}
      />
    </button>
  );
}

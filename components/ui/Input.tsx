import { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export default function Input({ label, error, id, className = "", ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <input
        id={inputId}
        {...props}
        className={`w-full rounded-lg border px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground bg-surface transition-shadow focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent ${error ? "border-danger focus:ring-danger" : "border-border-strong"} ${className}`}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}

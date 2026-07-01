import { TextareaHTMLAttributes } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export default function Textarea({ label, error, id, className = "", rows = 4, ...props }: TextareaProps) {
  const textareaId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={textareaId} className="text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        {...props}
        className={`w-full rounded-lg border px-3 py-2 text-sm text-foreground placeholder:text-subtle-foreground bg-surface transition-shadow focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-y ${error ? "border-danger focus:ring-danger" : "border-border-strong"} ${className}`}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}

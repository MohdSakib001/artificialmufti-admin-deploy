type AlertVariant = "success" | "error";

const variantCls: Record<AlertVariant, string> = {
  success: "bg-success text-success-foreground border-success-border",
  error: "bg-error text-error-foreground border-error-border",
};

const iconCls: Record<AlertVariant, string> = {
  success: "text-success-foreground",
  error: "text-error-foreground",
};

interface AlertProps {
  variant: AlertVariant;
  message: string;
  onDismiss: () => void;
  className?: string;
}

export default function Alert({ variant, message, onDismiss, className = "" }: AlertProps) {
  return (
    <div
      role="alert"
      className={`sticky top-0 z-10 flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-sm ${variantCls[variant]} ${className}`}
    >
      <svg className={`w-5 h-5 shrink-0 ${iconCls[variant]}`} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        {variant === "success" ? (
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0Z" />
        ) : (
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.75h.008v.008H12V16.5Zm9-4.5a9 9 0 11-18 0 9 9 0 0118 0Z" />
        )}
      </svg>

      <p className="flex-1 min-w-0 pt-0.5">{message}</p>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="shrink-0 rounded-md p-1 -m-1 transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-ring"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

import { ButtonHTMLAttributes } from "react";

type Variant = "default" | "danger";

const variantCls: Record<Variant, string> = {
  default: "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
  danger: "text-danger hover:bg-error",
};

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: Variant;
}

export default function IconButton({
  label,
  variant = "default",
  className = "",
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed ${variantCls[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

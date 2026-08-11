type BadgeVariant = "success" | "warning" | "error" | "neutral" | "info";

const variants: Record<BadgeVariant, string> = {
  success: "bg-success text-success-foreground ring-success-border",
  warning: "bg-warning text-warning-foreground ring-warning-border",
  error:   "bg-error text-error-foreground ring-error-border",
  neutral: "bg-surface-selected text-muted-foreground ring-border",
  info:    "bg-info text-info-foreground ring-info-border",
};

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export default function Badge({ children, variant = "neutral", className = "" }: BadgeProps) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}

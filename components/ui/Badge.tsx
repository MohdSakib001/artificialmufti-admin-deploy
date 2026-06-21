type BadgeVariant = "success" | "warning" | "error" | "neutral" | "info";

const variants: Record<BadgeVariant, string> = {
  success: "bg-green-50 text-green-700 ring-green-600/20",
  warning: "bg-yellow-50 text-yellow-700 ring-yellow-600/20",
  error:   "bg-red-50 text-red-700 ring-red-600/20",
  neutral: "bg-gray-100 text-gray-600 ring-gray-500/20",
  info:    "bg-blue-50 text-blue-700 ring-blue-600/20",
};

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export default function Badge({ children, variant = "neutral", className = "" }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}

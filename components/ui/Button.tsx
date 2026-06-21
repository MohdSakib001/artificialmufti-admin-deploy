import { ButtonHTMLAttributes } from "react";

type Variant = "default" | "outline" | "ghost";
type Size = "sm" | "md";

const variantCls: Record<Variant, string> = {
  default: "bg-gray-900 text-white hover:bg-gray-700",
  outline: "border border-gray-300 text-gray-700 bg-white hover:bg-gray-50",
  ghost:   "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
};

const sizeCls: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export default function Button({ variant = "default", size = "md", className = "", children, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 disabled:opacity-50 disabled:pointer-events-none ${variantCls[variant]} ${sizeCls[size]} ${className}`}
    >
      {children}
    </button>
  );
}

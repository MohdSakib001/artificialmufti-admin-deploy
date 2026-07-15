interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export default function Card({ children, className = "" }: CardProps) {
  return (
    <div className={`bg-surface rounded-xl border border-border p-5 ${className}`}>
      {children}
    </div>
  );
}

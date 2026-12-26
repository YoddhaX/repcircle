import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

export function Card({ children, className, glow = false }: CardProps) {
  return (
    <div
      className={cn(
        "rep-card p-4 transition-all duration-200",
        glow && "rep-lime-glow border-[#B7FF00]/25",
        className
      )}
    >
      {children}
    </div>
  );
}

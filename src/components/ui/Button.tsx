import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "pill" | "ghost";
  children: ReactNode;
}

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      "w-full bg-[#B7FF00] text-[#101800] font-bold rounded-[14px] py-3.5 px-5 text-sm tracking-tight hover:brightness-105 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed",
    secondary:
      "w-full bg-white/[0.04] text-[#F4F7F2] border border-white/[0.12] font-semibold rounded-[14px] py-3.5 px-5 text-sm hover:bg-white/[0.08] active:scale-[0.99] transition-all disabled:opacity-50",
    pill: "bg-[#B7FF00] text-[#101800] font-bold rounded-full py-1.5 px-4 text-xs hover:brightness-105 active:scale-[0.97] transition-all disabled:opacity-50",
    ghost:
      "bg-transparent text-[#A4AEA5] hover:text-[#F4F7F2] font-medium rounded-[12px] py-2 px-3 text-xs transition-colors",
  };

  return (
    <button className={cn(variants[variant], className)} {...props}>
      {children}
    </button>
  );
}

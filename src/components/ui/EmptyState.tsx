import type { ReactNode } from "react";
import { Card } from "./Card";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center text-center py-8 px-5 space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-[#B7FF00]/10 border border-[#B7FF00]/20 flex items-center justify-center text-[#B7FF00]">
        {icon}
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-bold text-[#F4F7F2]">{title}</h3>
        <p className="text-xs text-[#A4AEA5] leading-relaxed max-w-[260px]">
          {description}
        </p>
      </div>
      {action && <div className="pt-1 w-full max-w-[220px]">{action}</div>}
    </Card>
  );
}

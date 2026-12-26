import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[14px] bg-white/[0.06]",
        className
      )}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-4 px-4 pt-6 pb-28">
      <Skeleton className="h-8 w-44" />
      <Skeleton className="h-4 w-64" />
      <Skeleton className="h-44 w-full rounded-[18px]" />
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-24 rounded-[18px]" />
        <Skeleton className="h-24 rounded-[18px]" />
      </div>
      <Skeleton className="h-32 w-full rounded-[18px]" />
    </div>
  );
}

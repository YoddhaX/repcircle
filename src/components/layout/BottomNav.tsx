"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Dumbbell,
  Home,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/workouts", label: "Workouts", icon: Dumbbell },
  { href: "/friends", label: "Circle", icon: Users },
  { href: "/challenges", label: "Goals", icon: Trophy },
  { href: "/progress", label: "Stats", icon: BarChart3 },
  { href: "/ai-coach", label: "Coach", icon: Sparkles },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[376px] z-40"
    >
      <div className="rep-glass-nav rounded-[22px] px-2 py-2 flex items-center justify-between shadow-2xl">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 rounded-[14px] transition-all",
                active
                  ? "bg-[#B7FF00] text-[#101800] font-bold"
                  : "text-[#A4AEA5] hover:text-[#F4F7F2]"
              )}
            >
              <Icon className="w-4 h-4" strokeWidth={active ? 2.4 : 1.9} />
              <span className="text-[10px] leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

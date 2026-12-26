"use client";

import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

interface MobileShellProps {
  children: ReactNode;
  hideNav?: boolean;
}

export function MobileShell({ children, hideNav = false }: MobileShellProps) {
  return (
    <div className="flex-1 flex flex-col">
      <main className={hideNav ? "flex-1 px-4 py-6" : "flex-1 px-4 pt-6 pb-28"}>
        {children}
      </main>
      {!hideNav && <BottomNav />}
    </div>
  );
}

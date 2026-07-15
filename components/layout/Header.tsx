"use client";

import ThemeToggle from "@/components/theme/ThemeToggle";
import { useSidebar } from "./SidebarContext";

export default function Header() {
  const { toggle } = useSidebar();
  return (
    <header className="shrink-0 h-14 flex items-center gap-3 px-4 bg-surface border-b border-border">
      <button
        onClick={toggle}
        className="p-2 rounded-md text-muted-foreground hover:bg-surface-hover hover:text-foreground transition-colors md:hidden"
        aria-label="Toggle sidebar"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
        </svg>
      </button>

      <div className="flex-1" />

      <ThemeToggle />

      <div className="w-8 h-8 rounded-full bg-surface-selected flex items-center justify-center text-xs font-semibold text-muted-foreground">
        A
      </div>
    </header>
  );
}

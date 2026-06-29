"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  GitCompare,
  BarChart3,
  Activity,
  Settings,
  Building2
} from "lucide-react";
import { cn } from "@/lib/utils";

import { useAuth } from "@/lib/auth-context";

export function Sidebar({ isOpen, setIsOpen }: { isOpen?: boolean; setIsOpen?: (v: boolean) => void }) {
  const pathname = usePathname();
  const { user } = useAuth();

  const getNavItems = (role?: string) => {
    const items = [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    ];

    if (role === "Administrator" || role === "Procurement Officer") {
      items.push({ href: "/vendors", label: "Vendors", icon: Users });
      items.push({ href: "/quotations", label: "Quotation Requests", icon: FileText });
      items.push({ href: "/comparison", label: "Compare Quotations", icon: GitCompare });
      
      if (role === "Administrator") {
        items.push({ href: "/users", label: "User Management", icon: Users });
        items.push({ href: "/activity-logs", label: "Activity Logs", icon: Activity });
      }
      
      items.push({ href: "/reports", label: "Reports", icon: BarChart3 });
    }

    if (role === "Vendor") {
      items.push({ href: "/quotations", label: "Assigned RFQs", icon: FileText });
    }

    items.push({ href: "/settings", label: "Settings", icon: Settings });

    return items;
  };

  const navItems = getNavItems(user?.role);

  return (
    <aside className={cn(
      "fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[var(--color-border)] bg-[var(--color-sidebar)] transition-transform duration-300 md:translate-x-0",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="flex h-16 items-center px-6">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand)] text-white">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-[var(--text-title)] font-bold tracking-tight text-[var(--color-text-primary)] leading-none">
              Procura
            </h1>
            <p className="text-[10px] font-medium text-[var(--color-text-secondary)] mt-0.5">
              Smart Procurement
            </p>
          </div>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-[14px] font-medium transition-colors",
                isActive
                  ? "bg-[var(--color-background)] text-[var(--color-brand)] border border-[var(--color-border)]"
                  : "text-[var(--color-text-secondary)] hover:bg-[var(--color-background)] hover:text-[var(--color-text-primary)]"
              )}
              onClick={() => setIsOpen && setIsOpen(false)}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive
                    ? "text-[var(--color-brand)]"
                    : "text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)]"
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Theme Toggle */}
      <div className="p-4 border-t border-[var(--color-border)]">
        <ThemeToggle />
      </div>
    </aside>
  );
}

function ThemeToggle() {
  const { theme, setTheme, isDark } = require("@/lib/theme-context").useTheme();
  const { Moon, Sun, Monitor } = require("lucide-react");

  const cycleTheme = () => {
    if (theme === "light") setTheme("dark");
    else if (theme === "dark") setTheme("system");
    else setTheme("light");
  };

  const getIcon = () => {
    if (theme === "light") return <Sun className="h-4 w-4" />;
    if (theme === "dark") return <Moon className="h-4 w-4" />;
    return <Monitor className="h-4 w-4" />;
  };

  return (
    <button
      onClick={cycleTheme}
      className="flex items-center gap-3 w-full rounded-[var(--radius-md)] px-3 py-2.5 text-[14px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-background)] hover:text-[var(--color-text-primary)] transition-colors"
    >
      {getIcon()}
      <span className="capitalize">{theme} Theme</span>
    </button>
  );
}

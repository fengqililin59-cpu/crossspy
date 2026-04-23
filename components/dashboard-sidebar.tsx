"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems: { href: string; label: string }[] = [
  { href: "/dashboard", label: "概览" },
  { href: "/dashboard/trending", label: "爆品雷达" },
  { href: "/dashboard/competitor", label: "竞品分析" },
  { href: "/dashboard/listing", label: "AI Listing" },
  { href: "/dashboard/profit", label: "利润计算器" },
  { href: "/dashboard/saved", label: "我的选品库" },
  { href: "/dashboard/settings", label: "设置" },
  { href: "/dashboard/billing", label: "订阅与账单" },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-56 shrink-0 flex-col border-r border-border bg-card">
      <div className="border-b border-border px-4 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          CrossSpy
        </Link>
        <p className="text-xs text-muted-foreground">选品控制台</p>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 p-2">
        {navItems.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border space-y-2 p-2">
        <div className="flex items-center gap-2 rounded-md px-2 py-2">
          <UserButton afterSignOutUrl="/" />
          <span className="truncate text-xs text-muted-foreground">账户</span>
        </div>
        <Link
          href="/"
          className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          返回落地页
        </Link>
      </div>
    </aside>
  );
}

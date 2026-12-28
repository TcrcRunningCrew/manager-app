"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  CalendarCheck,
  FileSpreadsheet,
  LayoutDashboard,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "개요", icon: LayoutDashboard },
  { href: "/admin/activity", label: "출석", icon: CalendarCheck },
  { href: "/admin/users", label: "크루원", icon: Users },
  { href: "/admin/report", label: "기록 조회", icon: FileSpreadsheet },
  { href: "/admin/push", label: "알림", icon: Bell },
];

/** 넓은 화면: 왼쪽 메뉴 */
export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col border-r border-tcrc-line bg-tcrc-bg-inset p-3 lg:flex">
      <p className="px-3 pb-4 pt-2 text-tcrc-title3 font-bold">T.C.R.C 운영</p>
      <nav aria-label="운영 메뉴" className="flex flex-1 flex-col gap-1">
        {ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={cn(
              "flex h-10 items-center gap-3 rounded-tcrc-md px-3 text-tcrc-body transition-colors",
              pathname === href
                ? "bg-tcrc-bg-muted font-semibold text-tcrc-text-primary"
                : "text-tcrc-text-secondary hover:bg-tcrc-bg-surface",
            )}
          >
            <Icon size={18} aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
      <Link
        href="/"
        className="flex h-10 items-center gap-3 rounded-tcrc-md px-3 text-tcrc-body text-tcrc-text-secondary hover:bg-tcrc-bg-surface"
      >
        <ArrowLeft size={18} aria-hidden />
        앱으로 돌아가기
      </Link>
    </aside>
  );
}

/** 좁은 화면: 헤더 아래에서 옆으로 넘기는 메뉴 */
export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="운영 메뉴" className="flex h-12 items-center gap-1 overflow-x-auto px-4 lg:hidden">
      {ITEMS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={cn(
            "flex h-9 shrink-0 items-center rounded-tcrc-full px-3 text-tcrc-body transition-colors active:opacity-60",
            pathname === href
              ? "bg-tcrc-text-primary font-semibold text-tcrc-text-inverted"
              : "text-tcrc-text-secondary",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

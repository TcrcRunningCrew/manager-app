"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckCircle2, Home, LayoutDashboard, Trophy, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = { href: string; label: string; icon: LucideIcon };

const TABS: Tab[] = [
  { href: "/", label: "홈", icon: Home },
  { href: "/checkout", label: "출석", icon: CheckCircle2 },
  { href: "/ranking", label: "랭킹", icon: Trophy },
];
const ADMIN_TAB: Tab = { href: "/admin", label: "운영", icon: LayoutDashboard };

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

/** 스크롤 영역(.main-content) 바로 아래에 놓이는 형제 요소라 fixed 가 필요 없다. */
export function BottomTabBar({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const tabs = isAdmin ? [...TABS, ADMIN_TAB] : TABS;

  return (
    <nav aria-label="주요 메뉴" className="tab-bar">
      {tabs.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            onClick={(e) => {
              // 이미 보고 있는 탭을 누르면 맨 위로 올라간다.
              if (pathname !== href) return;
              e.preventDefault();
              document.querySelector(".main-content")?.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={cn(
              "flex h-14 flex-1 flex-col items-center justify-center gap-1 text-tcrc-caption transition-colors active:opacity-60",
              active ? "text-tcrc-accent" : "text-tcrc-text-tertiary",
            )}
          >
            <Icon size={22} strokeWidth={active ? 2.4 : 2} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

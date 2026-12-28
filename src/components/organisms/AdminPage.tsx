import { AdminTabs } from "./AdminNav";

interface AdminPageProps {
  title: string;
  subtitle?: string;
  /** 제목 오른쪽에 놓이는 조작 (달 고르기 등) */
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/** 운영 화면 공통 틀. 헤더 높이는 globals.css 의 --admin-header-h 와 같아야 한다. */
export function AdminPage({ title, subtitle, actions, children }: AdminPageProps) {
  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-40 h-[var(--admin-header-h)] border-b border-tcrc-line bg-tcrc-bg-primary pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-3 px-4 lg:h-full lg:px-6">
          <div className="min-w-0">
            <h1 className="truncate text-tcrc-title2">{title}</h1>
            {subtitle && <p className="truncate text-tcrc-caption text-tcrc-text-tertiary">{subtitle}</p>}
          </div>
          {actions}
        </div>
        <AdminTabs />
      </header>
      <div className="mx-auto w-full max-w-[1280px] flex-1 pb-8 pl-[calc(16px+env(safe-area-inset-left))] pr-[calc(16px+env(safe-area-inset-right))] pt-4 lg:px-6">
        {children}
      </div>
    </div>
  );
}

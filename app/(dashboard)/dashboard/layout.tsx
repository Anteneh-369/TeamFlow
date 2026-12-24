
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  Settings,
  Activity,
  Shield,
  Menu,
  ChevronDown,
  Plus,
  Search,
  Command
} from 'lucide-react';

import { Button } from '@/components/ui/button';

const mainNavigation = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Projects', href: '/dashboard/projects', icon: FolderKanban },
  { label: 'My tasks', href: '/dashboard/tasks', icon: CheckSquare },
  { label: 'Board', href: '/dashboard/board', icon: LayoutDashboard }
];

const workspaceNavigation = [
  { label: 'Team members', href: '/dashboard/team', icon: Users },
  { label: 'Activity', href: '/dashboard/activity', icon: Activity }
];

const settingsNavigation = [
  { label: 'General', href: '/dashboard/general', icon: Settings },
  { label: 'Security', href: '/dashboard/security', icon: Shield }
];

export default function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  function renderNavigation(items: typeof mainNavigation) {
    return items.map((item) => {
      const Icon = item.icon;
      const active =
        pathname === item.href ||
        (item.href !== '/dashboard' &&
          pathname.startsWith(`${item.href}/`));

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setIsSidebarOpen(false)}
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            active
              ? 'bg-primary/10 text-primary'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          }`}
        >
          <Icon className="h-[18px] w-[18px]" />
          {item.label}
        </Link>
      );
    });
  }

  return (
    <div className="flex min-h-[calc(100dvh-68px)] w-full bg-background">
      {isSidebarOpen && (
        <button
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-background transition-transform duration-200 lg:sticky lg:top-0 lg:h-[calc(100dvh-68px)] lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b px-5">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
              T
            </div>
            <span className="text-lg font-bold tracking-tight">
              TeamFlow
            </span>
          </Link>
        </div>

        <div className="border-b p-4">
          <button className="flex w-full items-center justify-between rounded-lg border p-3 text-left hover:bg-muted">
            <div>
              <p className="text-xs text-muted-foreground">Workspace</p>
              <p className="text-sm font-semibold">My Workspace</p>
            </div>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto p-4">
          <section className="space-y-1">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Workspace
            </p>
            {renderNavigation(mainNavigation)}
          </section>

          <section className="space-y-1">
            <div className="mb-2 flex items-center justify-between px-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Team
              </p>
              <Plus className="h-4 w-4 text-muted-foreground" />
            </div>
            {renderNavigation(workspaceNavigation)}
          </section>

          <section className="space-y-1">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Administration
            </p>
            {renderNavigation(settingsNavigation)}
          </section>
        </nav>

        <div className="border-t p-4">
          <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
              TF
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">TeamFlow</p>
              <p className="text-xs text-muted-foreground">Workspace plan</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
              <span>Workspace</span>
              <span>/</span>
              <span className="font-medium text-foreground">
                {pathname.split('/').filter(Boolean).pop()?.replace(/-/g, ' ') || 'Overview'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="hidden gap-2 sm:flex">
              <Search className="h-4 w-4" />
              Search
              <Command className="h-3 w-3" />
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1440px]">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

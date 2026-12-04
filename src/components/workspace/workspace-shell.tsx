"use client";

import {
  Activity,
  Brain,
  HeartPulse,
  LayoutList,
  LogOut,
  Timer,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { SerevaLogo } from "@/components/brand/sereva-logo";
import { authClient } from "@/lib/auth-client";

interface WorkspaceShellProps {
  userName: string;
  userEmail: string;
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: "/workspace", label: "Planner", icon: LayoutList, matchExact: true },
  { href: "/workspace/focus", label: "Deep Focus", icon: Timer, matchExact: false },
  { href: "/workspace/reframe", label: "CBT Check-in", icon: Brain, matchExact: false },
  { href: "/workspace/analytics", label: "Analytics", icon: Activity, matchExact: false },
] as const;

export function WorkspaceShell({
  userName,
  userEmail,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="botanical-backdrop flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-linen bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/workspace"
            className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          >
            <SerevaLogo />
          </Link>

          <nav
            aria-label="Workspace navigation"
            className="hidden items-center gap-1 rounded-2xl border border-linen bg-surface/90 p-1 shadow-2xs md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.matchExact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
                    active
                      ? "bg-sage text-white shadow-2xs"
                      : "text-ink-soft hover:bg-oat hover:text-ink"
                  }`}
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/workspace/focus?mode=overwhelmed"
              className="inline-flex items-center gap-1.5 rounded-xl border border-terracotta/30 bg-terracotta-tint px-3 py-2 text-xs font-semibold text-terracotta transition-colors hover:bg-[#f4dfd8] sm:text-sm"
            >
              <HeartPulse className="size-4 shrink-0" />
              <span className="hidden sm:inline">Feeling Overwhelmed</span>
              <span className="sm:hidden">Reset</span>
            </Link>

            <div className="hidden text-right lg:block">
              <p className="text-xs font-semibold text-ink">{userName}</p>
              <p className="text-[11px] text-ink-muted">{userEmail}</p>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              title="Sign out"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-linen bg-surface text-ink-soft transition-colors hover:bg-oat hover:text-ink disabled:opacity-50"
            >
              <LogOut className="size-4" />
              <span className="sr-only">Sign out</span>
            </button>
          </div>
        </div>

        {/* Mobile Bottom-style Subnav inside header for small screens */}
        <nav
          aria-label="Mobile workspace navigation"
          className="flex items-center gap-1 overflow-x-auto border-t border-linen/80 px-3 py-2 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.matchExact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-sage text-white"
                    : "bg-surface text-ink-soft hover:bg-oat"
                }`}
              >
                <Icon className="size-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}

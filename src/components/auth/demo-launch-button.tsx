"use client";

import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface DemoLaunchButtonProps {
  label?: string;
  variant?: "primary" | "secondary" | "subtle";
  className?: string;
}

/**
 * Signs directly into the public Sereva demo account (preloaded with 7 days of
 * energy check-ins, tasks, focus sessions, and CBT reflections) in one click.
 */
export function DemoLaunchButton({
  label = "Try Demo Workspace (1-Click)",
  variant = "primary",
  className = "",
}: DemoLaunchButtonProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLaunch() {
    setError(null);
    setIsPending(true);
    try {
      const res = await fetch("/api/demo", { method: "POST" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || "Could not launch demo workspace.");
      }
      router.push("/workspace");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start demo mode.");
      setIsPending(false);
    }
  }

  const styles =
    variant === "primary"
      ? "bg-sage text-white hover:bg-sage-deep shadow-sm"
      : variant === "secondary"
        ? "border border-sage/30 bg-sage-tint text-sage-deep hover:bg-[#dce8df]"
        : "border border-linen bg-surface text-ink hover:bg-oat";

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleLaunch}
        disabled={isPending}
        className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage disabled:cursor-not-allowed disabled:opacity-65 ${styles} ${className}`}
      >
        <Sparkles className="size-4 shrink-0" />
        <span>{isPending ? "Preparing 7-day workspace…" : label}</span>
      </button>
      {error ? (
        <p role="alert" className="text-xs font-medium text-terracotta">
          {error}
        </p>
      ) : null}
    </div>
  );
}

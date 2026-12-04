import type { Metadata } from "next";
import { Suspense } from "react";
import { DeepWorkTimer } from "@/components/focus/deep-work-timer";

export const metadata: Metadata = {
  title: "Deep Focus & Somatic Timer — Sereva Workspace",
  description:
    "Distraction-free fullscreen focus sanctuary with Web Audio API ambient soundscapes and guided somatic resets.",
};

export default function FocusPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[520px] animate-pulse rounded-3xl border border-linen bg-surface" />
      }
    >
      <DeepWorkTimer />
    </Suspense>
  );
}

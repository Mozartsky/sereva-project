import type { Metadata } from "next";
import { CbtReframeWorkspace } from "@/components/reframe/cbt-reframe-workspace";

export const metadata: Metadata = {
  title: "CBT Micro-Check-in — Sereva Workspace",
  description:
    "Smart Cognitive Reframing powered by structured CBT guidance and 1-click planner integration.",
};

export default function ReframePage() {
  return <CbtReframeWorkspace />;
}

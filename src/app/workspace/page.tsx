import type { Metadata } from "next";
import { EnergyPlannerWorkspace } from "@/components/planner/energy-planner-workspace";

export const metadata: Metadata = {
  title: "Planner — Sereva Workspace",
  description: "Energy-Based Task & Break Planner",
};

export default function WorkspacePlannerPage() {
  return <EnergyPlannerWorkspace />;
}

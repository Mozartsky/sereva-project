import type { Metadata } from "next";
import { BurnoutAnalyticsDashboard } from "@/components/analytics/burnout-analytics-dashboard";

export const metadata: Metadata = {
  title: "Burnout & Focus Analytics — Sereva Workspace",
  description:
    "7-day focus-to-recovery ratio, mental energy trends, stress trigger breakdown, and early burnout risk detection.",
};

export default function AnalyticsPage() {
  return <BurnoutAnalyticsDashboard />;
}

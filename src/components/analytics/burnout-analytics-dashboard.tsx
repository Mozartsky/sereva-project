"use client";

import {
  Activity,
  AlertTriangle,
  BatteryMedium,
  Brain,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wind,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BurnoutAnalyticsSummary } from "@/lib/analytics-engine";

export function BurnoutAnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<BurnoutAnalyticsSummary | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/analytics", { cache: "no-store" });
      if (!res.ok) throw new Error("Could not load analytics.");
      const data = (await res.json()) as { analytics: BurnoutAnalyticsSummary };
      setAnalytics(data.analytics);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to fetch analytics.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchInitial() {
      try {
        const res = await fetch("/api/analytics", { cache: "no-store" });
        if (!res.ok) throw new Error("Could not load analytics.");
        const data = (await res.json()) as { analytics: BurnoutAnalyticsSummary };
        if (active) {
          setAnalytics(data.analytics);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to fetch analytics.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchInitial();
    return () => {
      active = false;
    };
  }, []);

  async function handleLoadDemoData(reset: boolean) {
    setSeeding(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/demo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset }),
      });
      if (!res.ok) throw new Error("Could not seed demo data.");
      await loadAnalytics();
      setNotice(
        reset
          ? "7-day demo dataset refreshed across Planner, Timer, CBT, and Analytics."
          : "7-day sample dataset loaded so you can inspect live trends.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load demo data.");
    } finally {
      setSeeding(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-44 animate-pulse rounded-3xl border border-linen bg-surface" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((k) => (
            <div
              key={k}
              className="h-28 animate-pulse rounded-3xl border border-linen bg-surface"
            />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-3xl border border-linen bg-surface" />
          <div className="h-80 animate-pulse rounded-3xl border border-linen bg-surface" />
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="rounded-3xl border border-terracotta/30 bg-terracotta-tint p-6 text-sm text-terracotta">
        {error || "Analytics data could not be loaded."}
      </div>
    );
  }

  const riskTone =
    analytics.burnoutRisk.level === "Elevated"
      ? {
          card: "border-terracotta/35 bg-terracotta-tint/60",
          badge: "bg-terracotta text-white",
          scoreText: "text-terracotta",
          icon: AlertTriangle,
        }
      : analytics.burnoutRisk.level === "Moderate"
        ? {
            card: "border-amber-warm/35 bg-amber-tint/60",
            badge: "bg-amber-warm text-white",
            scoreText: "text-amber-warm",
            icon: Activity,
          }
        : {
            card: "border-sage/35 bg-sage-tint/65",
            badge: "bg-sage text-white",
            scoreText: "text-sage-deep",
            icon: ShieldCheck,
          };

  const RiskIcon = riskTone.icon;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-sage uppercase">
            Burnout Risk &amp; Focus Analytics Dashboard
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink">
            Your 7-day cognitive rhythm &amp; early burnout signals.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={seeding}
            onClick={() => handleLoadDemoData(analytics.hasData)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-sage/30 bg-sage-tint px-4 py-2 text-xs font-semibold text-sage-deep transition-colors hover:bg-[#dce8df] disabled:opacity-60"
          >
            {analytics.hasData ? (
              <RefreshCw className="size-3.5" />
            ) : (
              <Sparkles className="size-3.5" />
            )}
            <span>
              {seeding
                ? "Updating dataset…"
                : analytics.hasData
                  ? "Reset 7-Day Demo Data"
                  : "Load 7-Day Demo Data"}
            </span>
          </button>

          <Link
            href="/workspace"
            className="inline-flex items-center rounded-xl border border-linen bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-oat"
          >
            Back to Planner
          </Link>
        </div>
      </div>

      {notice ? (
        <div
          role="status"
          className="rounded-2xl border border-sage/30 bg-sage-tint px-4 py-3 text-sm font-medium text-sage-deep"
        >
          {notice}
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-terracotta/30 bg-terracotta-tint px-4 py-3 text-sm font-medium text-terracotta"
        >
          {error}
        </div>
      ) : null}

      {/* Burnout Early-Warning Banner */}
      <section className={`rounded-3xl border p-6 shadow-2xs ${riskTone.card}`}>
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="flex items-center gap-5 lg:col-span-4">
            <div className="flex size-24 shrink-0 flex-col items-center justify-center rounded-3xl border border-linen bg-surface shadow-xs">
              <span
                className={`font-mono text-3xl font-bold tabular-nums ${riskTone.scoreText}`}
              >
                {analytics.burnoutRisk.score}
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-ink-muted uppercase">
                / 100 Risk
              </span>
            </div>

            <div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${riskTone.badge}`}
              >
                <RiskIcon className="size-3.5" />
                {analytics.burnoutRisk.level} Burnout Risk
              </span>
              <h2 className="mt-2 font-serif text-lg leading-snug font-semibold text-ink">
                {analytics.burnoutRisk.headline}
              </h2>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            <div className="rounded-2xl border border-linen/80 bg-surface/90 p-4">
              <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                Observed Signals
              </p>
              <ul className="mt-2 flex flex-col gap-1.5 text-xs leading-relaxed text-ink-soft">
                {analytics.burnoutRisk.signals.map((signal) => (
                  <li key={signal} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-sage" />
                    <span>{signal}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-linen/80 bg-surface/90 p-4">
              <p className="text-[11px] font-bold tracking-wider text-sage-deep uppercase">
                Recommended Adjustments
              </p>
              <ul className="mt-2 flex flex-col gap-1.5 text-xs leading-relaxed text-ink">
                {analytics.burnoutRisk.recommendations.map((rec) => (
                  <li key={rec} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-sage" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-linen bg-surface p-5 shadow-2xs">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-semibold">7-Day Deep Focus</span>
            <Clock className="size-4 text-sage" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-ink tabular-nums">
            {analytics.totals.focusMinutes}
            <span className="ml-1 text-sm font-medium text-ink-muted">min</span>
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {analytics.totals.completedTasks} task(s) completed overall
          </p>
        </div>

        <div className="rounded-3xl border border-linen bg-surface p-5 shadow-2xs">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-semibold">Recovery Balance</span>
            <Wind className="size-4 text-sage" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-ink tabular-nums">
            {analytics.totals.recoveryRatioPercent}%
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {analytics.totals.breakMinutes}m breaks · target ≥ 15%
          </p>
        </div>

        <div className="rounded-3xl border border-linen bg-surface p-5 shadow-2xs">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-semibold">Avg Mental Energy</span>
            <BatteryMedium className="size-4 text-amber-warm" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-ink tabular-nums">
            {analytics.totals.avgEnergy !== null
              ? `${analytics.totals.avgEnergy}/5`
              : "—"}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {analytics.totals.openHighLoadTasks} open high-load task(s)
          </p>
        </div>

        <div className="rounded-3xl border border-linen bg-surface p-5 shadow-2xs">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-semibold">Stress Interventions</span>
            <Brain className="size-4 text-terracotta" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-ink tabular-nums">
            {analytics.totals.reflectionsCount + analytics.totals.somaticResets}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {analytics.totals.reflectionsCount} CBT check-ins ·{" "}
            {analytics.totals.somaticResets} somatic resets
          </p>
        </div>
      </section>

      {/* Primary Charts Row */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Chart 1: Focus vs. Recovery Break Minutes */}
        <div className="rounded-3xl border border-linen bg-surface p-5 shadow-2xs sm:p-6">
          <div className="mb-4">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Focus vs. Recovery Time (Last 7 Days)
            </h2>
            <p className="text-xs text-ink-muted">
              Minutes of deep work compared with intentional break &amp; somatic
              recovery sessions.
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.dailySeries}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e5e0d5"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#4d5e55", fontSize: 12 }}
                  axisLine={{ stroke: "#e5e0d5" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#76877e", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="m"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e5e0d5",
                    borderRadius: "14px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="focusMinutes"
                  name="Deep Focus (min)"
                  fill="#4b6e5a"
                  radius={[8, 8, 0, 0]}
                />
                <Bar
                  dataKey="breakMinutes"
                  name="Recovery & Breaks (min)"
                  fill="#a6c6b3"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Daily Mental Energy Trajectory */}
        <div className="rounded-3xl border border-linen bg-surface p-5 shadow-2xs sm:p-6">
          <div className="mb-4">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Mental Energy Trend (Scale 1–5)
            </h2>
            <p className="text-xs text-ink-muted">
              Tracks daily energy check-ins against a steady baseline (3.0) to
              spot fatigue dips early.
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={analytics.dailySeries}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="energyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c98a3a" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#c98a3a" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e5e0d5"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#4d5e55", fontSize: 12 }}
                  axisLine={{ stroke: "#e5e0d5" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fill: "#76877e", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <ReferenceLine
                  y={3}
                  stroke="#4b6e5a"
                  strokeDasharray="4 4"
                  label={{
                    value: "Steady (3)",
                    position: "insideTopRight",
                    fill: "#4b6e5a",
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e5e0d5",
                    borderRadius: "14px",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="avgEnergy"
                  name="Mental Energy"
                  stroke="#c98a3a"
                  strokeWidth={2.75}
                  fill="url(#energyFill)"
                  connectNulls
                  dot={{ r: 4, fill: "#c98a3a", stroke: "#ffffff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Stress Trigger Frequency Breakdown */}
      <section className="rounded-3xl border border-linen bg-surface p-5 shadow-2xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-ink">
              Stress Trigger Frequency (From CBT Check-ins)
            </h2>
            <p className="text-xs text-ink-muted">
              Understand which cognitive stressors drain your energy most often
              so you can intervene earlier.
            </p>
          </div>
          <Link
            href="/workspace/reframe"
            className="rounded-xl border border-sage/30 bg-sage-tint px-3.5 py-2 text-xs font-semibold text-sage-deep hover:bg-[#dce8df]"
          >
            + Log New CBT Check-in
          </Link>
        </div>

        {analytics.triggerFrequency.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-linen-strong bg-canvas/60 px-4 py-8 text-center text-xs text-ink-muted">
            No CBT stress triggers recorded in the last 7 days. Complete a quick{" "}
            <Link
              href="/workspace/reframe"
              className="font-semibold text-sage-deep underline"
            >
              CBT Micro-Check-in
            </Link>{" "}
            or click <strong>Load 7-Day Demo Data</strong> above to preview.
          </div>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {analytics.triggerFrequency.map((item) => {
              const maxCount = analytics.triggerFrequency[0]?.count || 1;
              const widthPercent = Math.max(
                14,
                Math.round((item.count / maxCount) * 100),
              );
              return (
                <div
                  key={item.category}
                  className="rounded-2xl border border-linen bg-canvas/65 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {item.label}
                    </span>
                    <span className="rounded-full bg-terracotta-tint px-2.5 py-0.5 font-mono text-xs font-bold text-terracotta">
                      {item.count}x
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-oat">
                    <div
                      className="h-full rounded-full bg-terracotta transition-all"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

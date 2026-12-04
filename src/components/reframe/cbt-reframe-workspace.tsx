"use client";

import {
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  PlusCircle,
  Sparkles,
  Wind,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  STRESS_CATEGORIES,
  type StressCategoryValue,
} from "@/lib/cbt-engine";

interface CbtReflectionRecord {
  id: string;
  triggerCategory: StressCategoryValue;
  complaint: string;
  thoughtPattern: string;
  reframing: string;
  microActionTitle: string;
  source: string;
  addedToPlanner: boolean;
  createdAt: string;
}

const SAMPLE_PROMPTS: Array<{
  category: StressCategoryValue;
  text: string;
}> = [
  {
    category: "DEADLINE_PRESSURE",
    text: "I have three assignments due before Friday and I feel frozen like I'm going to miss all of them.",
  },
  {
    category: "PERFECTIONISM",
    text: "I keep restarting my presentation slides because the first section doesn't look impressive enough.",
  },
  {
    category: "INFORMATION_OVERLOAD",
    text: "I have 20 browser tabs open and my head feels foggy — I don't even remember what I meant to finish first.",
  },
];

export function CbtReframeWorkspace() {
  const [triggerCategory, setTriggerCategory] =
    useState<StressCategoryValue>("DEADLINE_PRESSURE");
  const [complaint, setComplaint] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [promotingId, setPromotingId] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<{
    reflection: CbtReflectionRecord;
    compassionateNote?: string;
  } | null>(null);
  const [history, setHistory] = useState<CbtReflectionRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadReflections() {
      try {
        const res = await fetch("/api/cbt", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { reflections: CbtReflectionRecord[] };
        if (active) {
          setHistory(data.reflections);
        }
      } finally {
        if (active) setLoadingHistory(false);
      }
    }
    void loadReflections();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (complaint.trim().length < 6) {
      setError("Write at least a brief sentence describing what feels stressful right now.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/cbt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          triggerCategory,
          complaint: complaint.trim(),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        reflection?: CbtReflectionRecord;
        compassionateNote?: string;
        error?: string;
      } | null;

      if (!res.ok || !data?.reflection) {
        throw new Error(data?.error || "Could not complete reframing right now.");
      }

      setLatestResult({
        reflection: data.reflection,
        compassionateNote: data.compassionateNote,
      });
      setHistory((prev) => [data.reflection!, ...prev]);
      setComplaint("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePromoteToPlanner(reflectionId: string) {
    setPromotingId(reflectionId);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch(`/api/cbt/${reflectionId}/promote`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Could not add micro-action to your planner.");

      setHistory((prev) =>
        prev.map((item) =>
          item.id === reflectionId ? { ...item, addedToPlanner: true } : item,
        ),
      );
      setLatestResult((prev) =>
        prev && prev.reflection.id === reflectionId
          ? {
              ...prev,
              reflection: { ...prev.reflection, addedToPlanner: true },
            }
          : prev,
      );
      setNotice(
        "Micro-action added as a Low-Load priority task in your Energy-Based Task Planner!",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add task.");
    } finally {
      setPromotingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-sage uppercase">
            Smart Cognitive Reframing · AI Micro-Check-in
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink">
            Untangle stress into one calm, doable step.
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-ink-soft">
            Grounded in Cognitive Behavioral Therapy (CBT). Pick your current
            stressor, share 1–2 honest sentences, and receive a balanced
            perspective plus one low-friction micro-action for your planner.
          </p>
        </div>

        <Link
          href="/workspace/focus?mode=overwhelmed"
          className="inline-flex items-center gap-2 rounded-xl border border-sage/30 bg-sage-tint px-4 py-2 text-xs font-semibold text-sage-deep transition-colors hover:bg-[#dce8df]"
        >
          <Wind className="size-4" />
          <span>Do 60s Breathing First</span>
        </Link>
      </div>

      {notice ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage/30 bg-sage-tint px-4 py-3 text-sm font-medium text-sage-deep"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" />
            {notice}
          </span>
          <Link
            href="/workspace"
            className="inline-flex items-center gap-1 text-xs font-bold underline underline-offset-4"
          >
            <span>Open Planner</span>
            <ArrowRight className="size-3.5" />
          </Link>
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

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left: Structured CBT Check-in Form */}
        <section className="rounded-3xl border border-linen bg-surface p-5 shadow-2xs sm:p-6 lg:col-span-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <span className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                Step 1 · What feels heaviest right now?
              </span>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {STRESS_CATEGORIES.map((item) => {
                  const selected = triggerCategory === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setTriggerCategory(item.value)}
                      className={`flex cursor-pointer flex-col items-start rounded-2xl border p-3 text-left transition-all ${
                        selected
                          ? "border-sage bg-sage-tint shadow-2xs"
                          : "border-linen bg-canvas/60 hover:border-sage/40 hover:bg-oat/60"
                      }`}
                    >
                      <span
                        className={`text-xs font-semibold ${
                          selected ? "text-sage-deep" : "text-ink"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="mt-1 text-[11px] leading-snug text-ink-muted">
                        {item.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="cbt-complaint"
                className="text-xs font-semibold tracking-wider text-ink-muted uppercase"
              >
                Step 2 · Write 1–2 honest sentences
              </label>
              <textarea
                id="cbt-complaint"
                rows={4}
                required
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                placeholder="Example: I feel overwhelmed by how much code is left and I keep staring at the screen without starting..."
                className="mt-2.5 w-full rounded-2xl border border-linen-strong bg-canvas/50 p-3.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted/75 focus:border-sage focus:bg-surface focus:outline-none"
              />

              {/* Quick sample chips for easy testing */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-ink-muted">
                  Quick try:
                </span>
                {SAMPLE_PROMPTS.map((sample, idx) => (
                  <button
                    key={sample.category}
                    type="button"
                    onClick={() => {
                      setTriggerCategory(sample.category);
                      setComplaint(sample.text);
                    }}
                    className="cursor-pointer rounded-lg border border-linen bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink-soft transition-colors hover:border-sage/40 hover:bg-oat hover:text-ink"
                  >
                    Example #{idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-sage px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-sage-deep disabled:cursor-not-allowed disabled:opacity-65"
            >
              <Sparkles className="size-4" />
              <span>
                {submitting
                  ? "Generating rational CBT reframe…"
                  : "Reframe Thought & Suggest Micro-Action"}
              </span>
            </button>
          </form>
        </section>

        {/* Right: Structured Reframing Output + Recent Reflections */}
        <section className="flex flex-col gap-5 lg:col-span-6">
          {latestResult ? (
            <div className="rounded-3xl border border-sage/35 bg-surface p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-tint px-3 py-1 text-xs font-semibold text-amber-warm">
                  <Brain className="size-3.5" />
                  Pattern: {latestResult.reflection.thoughtPattern}
                </span>
                <span className="rounded-full bg-oat px-2.5 py-1 font-mono text-[11px] font-medium text-ink-muted">
                  {latestResult.reflection.source === "ai"
                    ? "Live AI CBT JSON"
                    : "Built-in CBT Engine"}
                </span>
              </div>

              <div className="mt-4">
                <p className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                  Balanced Reframing
                </p>
                <p className="mt-1.5 font-serif text-lg leading-relaxed text-ink">
                  &ldquo;{latestResult.reflection.reframing}&rdquo;
                </p>
                {latestResult.compassionateNote ? (
                  <p className="mt-2 text-xs italic text-ink-soft">
                    {latestResult.compassionateNote}
                  </p>
                ) : null}
              </div>

              <div className="mt-5 rounded-2xl border border-sage/30 bg-sage-tint/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold tracking-wider text-sage-deep uppercase">
                    Recommended 10-Min Micro-Action
                  </span>
                  <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-sage-deep">
                    Low Load
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-ink">
                  {latestResult.reflection.microActionTitle}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {latestResult.reflection.addedToPlanner ? (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-white">
                      <Check className="size-4" />
                      <span>Added to Planner</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={promotingId === latestResult.reflection.id}
                      onClick={() =>
                        handlePromoteToPlanner(latestResult.reflection.id)
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-sage-deep disabled:opacity-60"
                    >
                      <PlusCircle className="size-4" />
                      <span>
                        {promotingId === latestResult.reflection.id
                          ? "Adding…"
                          : "1-Click Add to Task Planner"}
                      </span>
                    </button>
                  )}

                  <Link
                    href="/workspace"
                    className="inline-flex items-center gap-1 rounded-xl border border-sage/30 bg-surface px-3.5 py-2 text-xs font-semibold text-sage-deep transition-colors hover:bg-canvas"
                  >
                    <span>View in Planner</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-linen-strong bg-surface/70 p-6 text-center">
              <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-sage-tint text-sage-deep">
                <Brain className="size-6" />
              </span>
              <h2 className="mt-3 font-serif text-xl font-semibold text-ink">
                Your structured CBT reframe will appear here
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-ink-soft">
                Sereva returns structured JSON containing (1) the underlying
                cognitive stress pattern, (2) a grounded reframe, and (3) a
                single low-friction micro-action ready for 1-click insertion
                into your task planner.
              </p>
            </div>
          )}

          {/* Reflection History */}
          <div className="rounded-3xl border border-linen bg-surface p-5 shadow-2xs sm:p-6">
            <div className="flex items-center justify-between border-b border-linen pb-3">
              <h2 className="font-serif text-lg font-semibold text-ink">
                Recent Reflections ({history.length})
              </h2>
              <Link
                href="/workspace/analytics"
                className="text-xs font-semibold text-sage-deep hover:underline"
              >
                See Trigger Trends →
              </Link>
            </div>

            {loadingHistory ? (
              <div className="mt-4 h-28 animate-pulse rounded-2xl bg-oat" />
            ) : history.length === 0 ? (
              <p className="mt-4 text-xs text-ink-muted">
                No CBT reflections logged yet. Complete your first check-in on
                the left.
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {history.slice(0, 6).map((item) => {
                  const categoryLabel =
                    STRESS_CATEGORIES.find(
                      (c) => c.value === item.triggerCategory,
                    )?.label ?? item.triggerCategory;
                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-linen bg-canvas/60 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-oat px-2.5 py-0.5 text-[11px] font-semibold text-ink-soft">
                          {categoryLabel}
                        </span>
                        <span className="text-[11px] font-medium text-amber-warm">
                          {item.thoughtPattern}
                        </span>
                      </div>
                      <p className="mt-2 text-xs italic text-ink-muted">
                        &ldquo;{item.complaint}&rdquo;
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-ink">
                        {item.reframing}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-linen/70 pt-2.5">
                        <span className="text-xs font-semibold text-sage-deep">
                          Next step: {item.microActionTitle}
                        </span>
                        {item.addedToPlanner ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sage">
                            <Check className="size-3.5" />
                            In Planner
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={promotingId === item.id}
                            onClick={() => handlePromoteToPlanner(item.id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-sage-tint px-2.5 py-1 text-[11px] font-semibold text-sage-deep hover:bg-sage hover:text-white"
                          >
                            <PlusCircle className="size-3" />
                            <span>Add to Planner</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

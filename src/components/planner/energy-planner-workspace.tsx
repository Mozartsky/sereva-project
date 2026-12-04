"use client";

import {
  Battery,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  BatteryWarning,
  Brain,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Eye,
  Play,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
  Wind,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  buildAdaptivePlan,
  type CognitiveLoadLevel,
  type PlannerTaskItem,
} from "@/lib/planner-engine";

const ENERGY_LEVELS = [
  { level: 1, label: "Depleted", short: "1", icon: BatteryWarning },
  { level: 2, label: "Low", short: "2", icon: BatteryLow },
  { level: 3, label: "Steady", short: "3", icon: BatteryMedium },
  { level: 4, label: "Clear", short: "4", icon: Battery },
  { level: 5, label: "Peak", short: "5", icon: BatteryFull },
] as const;

const LOAD_STYLES: Record<
  CognitiveLoadLevel,
  { label: string; badgeClass: string; activeClass: string }
> = {
  LOW: {
    label: "Low Load",
    badgeClass: "bg-sage-tint text-sage-deep border border-sage/25",
    activeClass: "border-sage bg-sage text-white",
  },
  MEDIUM: {
    label: "Medium Load",
    badgeClass: "bg-amber-tint text-amber-warm border border-amber-warm/30",
    activeClass: "border-amber-warm bg-amber-warm text-white",
  },
  HIGH: {
    label: "High Load",
    badgeClass: "bg-terracotta-tint text-terracotta border border-terracotta/30",
    activeClass: "border-terracotta bg-terracotta text-white",
  },
};

export function EnergyPlannerWorkspace() {
  const [tasks, setTasks] = useState<PlannerTaskItem[]>([]);
  const [energyLevel, setEnergyLevel] = useState<number>(3);
  const [energyNote, setEnergyNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingEnergy, setSavingEnergy] = useState(false);
  const [addingTask, setAddingTask] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // New task form state
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [cognitiveLoad, setCognitiveLoad] = useState<CognitiveLoadLevel>("MEDIUM");
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(25);

  const loadPlannerData = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/tasks", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load planner data.");
      const data = (await res.json()) as {
        tasks: PlannerTaskItem[];
        currentEnergy: number;
      };
      setTasks(data.tasks);
      setEnergyLevel(data.currentEnergy ?? 3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load planner.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchInitial() {
      try {
        const res = await fetch("/api/tasks", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load planner data.");
        const data = (await res.json()) as {
          tasks: PlannerTaskItem[];
          currentEnergy: number;
        };
        if (active) {
          setTasks(data.tasks);
          setEnergyLevel(data.currentEnergy ?? 3);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Could not load planner.");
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

  // Compute adaptive schedule instantly on client whenever energy or tasks change
  const plan = useMemo(
    () => buildAdaptivePlan(tasks, energyLevel),
    [tasks, energyLevel],
  );

  const completedTasks = useMemo(
    () => tasks.filter((t) => t.status === "COMPLETED"),
    [tasks],
  );

  async function handleSelectEnergy(level: number) {
    const previous = energyLevel;
    setEnergyLevel(level);
    setSavingEnergy(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch("/api/energy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level,
          note: energyNote.trim() || undefined,
        }),
      });
      if (!res.ok) throw new Error("Could not save energy check-in.");
      setEnergyNote("");
      setFeedback(`Energy updated to ${level}/5 — schedule re-prioritized automatically.`);
    } catch (err) {
      setEnergyLevel(previous);
      setError(err instanceof Error ? err.message : "Failed to update energy.");
    } finally {
      setSavingEnergy(false);
    }
  }

  async function handleAddTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (title.trim().length < 2) {
      setError("Please enter a task title (at least 2 characters).");
      return;
    }

    setAddingTask(true);
    setError(null);
    setFeedback(null);

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          notes: notes.trim() || undefined,
          cognitiveLoad,
          estimatedMinutes,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        task?: PlannerTaskItem;
        error?: string;
      } | null;

      if (!res.ok || !data?.task) {
        throw new Error(data?.error || "Could not create task.");
      }

      setTasks((prev) => [data.task!, ...prev]);
      setTitle("");
      setNotes("");
      setFeedback("Task added and placed according to your current mental energy.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add task.");
    } finally {
      setAddingTask(false);
    }
  }

  async function handleToggleComplete(task: PlannerTaskItem) {
    const nextStatus = task.status === "COMPLETED" ? "TODO" : "COMPLETED";
    setTasks((prev) =>
      prev.map((item) =>
        item.id === task.id ? { ...item, status: nextStatus } : item,
      ),
    );
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error("Failed to update task.");
    } catch {
      void loadPlannerData();
    }
  }

  async function handleDeleteTask(taskId: string) {
    setTasks((prev) => prev.filter((item) => item.id !== taskId));
    try {
      await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    } catch {
      void loadPlannerData();
    }
  }

  async function handleSeedSample() {
    setSeeding(true);
    setError(null);
    try {
      const res = await fetch("/api/demo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: false }),
      });
      if (!res.ok) throw new Error("Could not load sample data.");
      await loadPlannerData();
      setFeedback("7-day sample tasks, energy logs, and reflections loaded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to seed sample data.");
    } finally {
      setSeeding(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-44 animate-pulse rounded-3xl border border-linen bg-surface" />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-3xl border border-linen bg-surface lg:col-span-4" />
          <div className="h-80 animate-pulse rounded-3xl border border-linen bg-surface lg:col-span-8" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page Intro */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-sage uppercase">
            Energy-Based Task &amp; Break Planner
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink">
            Align your workload with today&apos;s mental capacity.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {tasks.length === 0 ? (
            <button
              type="button"
              onClick={handleSeedSample}
              disabled={seeding}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-sage/30 bg-sage-tint px-4 py-2 text-xs font-semibold text-sage-deep transition-colors hover:bg-[#dce8df] disabled:opacity-60"
            >
              <Sparkles className="size-4" />
              <span>{seeding ? "Loading sample…" : "Load 7-Day Sample Data"}</span>
            </button>
          ) : null}
          <Link
            href="/workspace/reframe"
            className="inline-flex items-center gap-2 rounded-xl border border-linen bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-oat"
          >
            <Brain className="size-4 text-sage" />
            <span>Stuck? Try CBT Check-in</span>
          </Link>
        </div>
      </div>

      {/* Feedback / Error */}
      {feedback ? (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-sage/30 bg-sage-tint px-4 py-3 text-sm font-medium text-sage-deep"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer text-xs underline opacity-75 hover:opacity-100"
          >
            Dismiss
          </button>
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

      {/* Energy Check-In Card */}
      <section className="rounded-3xl border border-linen bg-surface p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                Current Mental Energy Check-in
              </span>
              {savingEnergy ? (
                <span className="text-xs font-medium text-sage">Saving…</span>
              ) : null}
            </div>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
              {plan.profile.level} / 5 — {plan.profile.label}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              {plan.profile.summary}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div
              role="radiogroup"
              aria-label="Select current mental energy level from 1 to 5"
              className="grid grid-cols-5 gap-2"
            >
              {ENERGY_LEVELS.map((item) => {
                const Icon = item.icon;
                const isSelected = energyLevel === item.level;
                const toneActive =
                  item.level <= 2
                    ? "border-terracotta bg-terracotta text-white shadow-xs"
                    : item.level === 3
                      ? "border-amber-warm bg-amber-warm text-white shadow-xs"
                      : "border-sage bg-sage text-white shadow-xs";

                return (
                  <button
                    key={item.level}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectEnergy(item.level)}
                    className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border px-2.5 py-3 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage ${
                      isSelected
                        ? toneActive
                        : "border-linen bg-canvas text-ink-soft hover:border-sage/40 hover:bg-oat"
                    }`}
                  >
                    <Icon className="size-4" />
                    <span className="font-mono text-sm font-bold">
                      {item.short}
                    </span>
                    <span className="text-[11px] font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={energyNote}
              onChange={(e) => setEnergyNote(e.target.value)}
              placeholder="Optional note before tapping a level (e.g., slept 5 hours, post-class fatigue)…"
              className="w-full rounded-xl border border-linen bg-canvas/60 px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-sage focus:bg-surface focus:outline-none"
            />
          </div>
        </div>

        {/* Rule-Based Metrics Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-linen/80 pt-4 sm:grid-cols-4">
          <div className="rounded-2xl bg-canvas px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-ink-muted">
              Break Cadence
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-ink">
              Every {plan.profile.breakIntervalMinutes}m
            </p>
          </div>
          <div className="rounded-2xl bg-canvas px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-ink-muted">
              Planned Focus
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-ink">
              {plan.totalPlannedFocusMinutes} min
            </p>
          </div>
          <div className="rounded-2xl bg-sage-tint/70 px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-sage-deep">
              Protected Breaks
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-sage-deep">
              {plan.totalPlannedBreakMinutes} min
            </p>
          </div>
          <div className="rounded-2xl bg-oat/75 px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-ink-muted">
              Sheltered Heavy Tasks
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-ink">
              {plan.deferredHighLoad.length}
            </p>
          </div>
        </div>
      </section>

      {/* Main Split Workspace */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left: Add Task Form */}
        <section className="rounded-3xl border border-linen bg-surface p-5 shadow-2xs sm:p-6 lg:col-span-4">
          <div className="flex items-center gap-2">
            <Plus className="size-4 text-sage" />
            <h2 className="font-serif text-xl font-semibold text-ink">
              Add a Task
            </h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Tag its cognitive weight. Sereva places it automatically based on
            your energy check-in.
          </p>

          <form onSubmit={handleAddTask} className="mt-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="task-title"
                className="text-xs font-semibold text-ink"
              >
                Task title
              </label>
              <input
                id="task-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Outline introduction slides"
                className="min-h-11 rounded-xl border border-linen-strong bg-canvas/50 px-3.5 text-sm text-ink placeholder:text-ink-muted/75 focus:border-sage focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-ink">
                Cognitive Load
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["LOW", "MEDIUM", "HIGH"] as const).map((load) => {
                  const active = cognitiveLoad === load;
                  return (
                    <button
                      key={load}
                      type="button"
                      onClick={() => setCognitiveLoad(load)}
                      className={`cursor-pointer rounded-xl border px-2 py-2.5 text-xs font-semibold transition-all ${
                        active
                          ? LOAD_STYLES[load].activeClass
                          : "border-linen bg-canvas text-ink-soft hover:bg-oat"
                      }`}
                    >
                      {load === "LOW"
                        ? "Low"
                        : load === "MEDIUM"
                          ? "Medium"
                          : "High"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="task-minutes"
                className="flex items-center justify-between text-xs font-semibold text-ink"
              >
                <span>Estimated duration</span>
                <span className="font-mono text-sage-deep">
                  {estimatedMinutes} min
                </span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[10, 15, 25, 35, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setEstimatedMinutes(mins)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium transition-colors ${
                      estimatedMinutes === mins
                        ? "border-sage bg-sage-tint text-sage-deep"
                        : "border-linen bg-canvas text-ink-soft hover:bg-oat"
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="task-notes"
                className="text-xs font-semibold text-ink"
              >
                Notes <span className="font-normal text-ink-muted">(optional)</span>
              </label>
              <textarea
                id="task-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Smallest first step or helpful context…"
                className="rounded-xl border border-linen-strong bg-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/75 focus:border-sage focus:bg-surface focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={addingTask}
              className="mt-1 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-sage px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-sage-deep disabled:opacity-60"
            >
              <Plus className="size-4" />
              <span>{addingTask ? "Scheduling…" : "Add to Adaptive Queue"}</span>
            </button>
          </form>
        </section>

        {/* Right: Adaptive Queue + Mandatory Breaks + Deferred High Load */}
        <section className="flex flex-col gap-5 lg:col-span-8">
          <div className="rounded-3xl border border-linen bg-surface p-5 shadow-2xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-linen pb-4">
              <div>
                <h2 className="font-serif text-xl font-semibold text-ink">
                  Adaptive Focus Queue
                </h2>
                <p className="text-xs text-ink-muted">
                  Ordered automatically for Energy {plan.profile.level}/5 with
                  restorative breaks woven in.
                </p>
              </div>
              <span className="rounded-full bg-sage-tint px-3 py-1 font-mono text-xs font-semibold text-sage-deep">
                {plan.blocks.filter((b) => b.kind === "TASK").length} active ·{" "}
                {plan.blocks.filter((b) => b.kind === "BREAK").length} breaks
              </span>
            </div>

            {plan.blocks.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-sage-tint text-sage-deep">
                  <CheckCircle2 className="size-6" />
                </span>
                <div>
                  <p className="font-serif text-lg font-semibold text-ink">
                    Your active queue is clear.
                  </p>
                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
                    Add a task on the left, load 7-day sample data to explore, or
                    use CBT Check-in to turn a stressful thought into one gentle
                    micro-action.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {plan.blocks.map((block) => {
                  if (block.kind === "BREAK") {
                    const BreakIcon =
                      block.breakType === "eye_rest"
                        ? Eye
                        : block.breakType === "stretch"
                          ? Coffee
                          : Wind;
                    return (
                      <div
                        key={block.id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-dashed border-sage/45 bg-sage-tint/45 px-4 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-sage-deep shadow-2xs">
                            <BreakIcon className="size-4" />
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-bold tracking-wide text-sage-deep uppercase">
                                Mandatory Recovery Break
                              </span>
                              <span className="font-mono text-xs font-semibold text-sage-deep">
                                {block.durationMinutes} min
                              </span>
                            </div>
                            <p className="text-sm font-semibold text-ink">
                              {block.title}
                            </p>
                            <p className="mt-0.5 text-xs text-ink-soft">
                              {block.rationale}
                            </p>
                          </div>
                        </div>

                        <Link
                          href={`/workspace/focus?mode=break&minutes=${block.durationMinutes}`}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-sage/30 bg-surface px-3.5 py-2 text-xs font-semibold text-sage-deep transition-colors hover:bg-sage hover:text-white"
                        >
                          <Wind className="size-3.5" />
                          <span>Guided Reset</span>
                        </Link>
                      </div>
                    );
                  }

                  const { task } = block;
                  const loadMeta = LOAD_STYLES[task.cognitiveLoad];

                  return (
                    <article
                      key={block.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-linen bg-canvas/55 p-4 transition-all hover:border-sage/40 hover:bg-surface sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => handleToggleComplete(task)}
                          aria-label={`Mark "${task.title}" complete`}
                          className="mt-0.5 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-linen-strong bg-surface text-transparent transition-colors hover:border-sage hover:text-sage"
                        >
                          <Check className="size-3.5" />
                        </button>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-ink-muted">
                              #{block.priorityRank}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${loadMeta.badgeClass}`}
                            >
                              {loadMeta.label}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted">
                              <Clock className="size-3" />
                              {task.estimatedMinutes}m
                            </span>
                            {task.isMicroAction ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-sage-tint px-2 py-0.5 text-[11px] font-semibold text-sage-deep">
                                <Sparkles className="size-3" />
                                CBT Micro-Action
                              </span>
                            ) : null}
                          </div>

                          <h3 className="mt-1 text-sm font-semibold text-ink sm:text-base">
                            {task.title}
                          </h3>
                          {task.notes ? (
                            <p className="mt-0.5 text-xs text-ink-soft">
                              {task.notes}
                            </p>
                          ) : null}
                          <p className="mt-1.5 text-[11px] italic text-ink-muted">
                            Why here: {block.rationale}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                        <Link
                          href={`/workspace/focus?taskId=${encodeURIComponent(task.id)}&minutes=${task.estimatedMinutes}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-sage px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-sage-deep"
                        >
                          <Play className="size-3.5" />
                          <span>Start Focus</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task.id)}
                          aria-label={`Delete "${task.title}"`}
                          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-terracotta-tint hover:text-terracotta"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sheltered / Deferred High-Load Tasks (Burnout Shield) */}
          {plan.deferredHighLoad.length > 0 ? (
            <div className="rounded-3xl border border-terracotta/25 bg-terracotta-tint/55 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-surface text-terracotta shadow-2xs">
                  <ShieldAlert className="size-5" />
                </span>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-ink">
                    Burnout Shield — Sheltered High-Load Tasks (
                    {plan.deferredHighLoad.length})
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                    Because your current energy is{" "}
                    <strong>{plan.profile.level}/5</strong>, Sereva gently parked
                    these high-cognitive-load tasks to protect your focus. Raise
                    your energy check-in to 4–5/5 when refreshed to bring them
                    back to the top.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                {plan.deferredHighLoad.map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-col justify-between gap-2 rounded-2xl border border-terracotta/20 bg-surface/90 px-4 py-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-terracotta-tint px-2.5 py-0.5 text-[11px] font-semibold text-terracotta">
                          High Load · {task.estimatedMinutes}m
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-ink">
                        {task.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Link
                        href={`/workspace/focus?taskId=${encodeURIComponent(task.id)}&minutes=${task.estimatedMinutes}`}
                        className="rounded-xl border border-linen bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-oat hover:text-ink"
                      >
                        Focus Anyway
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        aria-label={`Delete "${task.title}"`}
                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-terracotta-tint hover:text-terracotta"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Completed Wins */}
          {completedTasks.length > 0 ? (
            <div className="rounded-3xl border border-linen bg-surface/80 p-5">
              <h3 className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                Completed Wins ({completedTasks.length})
              </h3>
              <ul className="mt-3 flex flex-col gap-2">
                {completedTasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-canvas/70 px-3.5 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleComplete(task)}
                      className="flex cursor-pointer items-center gap-2.5 text-left"
                    >
                      <span className="inline-flex size-5 items-center justify-center rounded-md bg-sage text-white">
                        <Check className="size-3.5" />
                      </span>
                      <span className="text-sm text-ink-muted line-through">
                        {task.title}
                      </span>
                    </button>
                    <span className="font-mono text-xs text-ink-muted">
                      {task.estimatedMinutes}m
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

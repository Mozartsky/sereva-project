import { STRESS_CATEGORIES, type StressCategoryValue } from "./cbt-engine";

export interface DailyWellbeingPoint {
  dateKey: string;
  label: string;
  focusMinutes: number;
  breakMinutes: number;
  avgEnergy: number | null;
  overwhelmCount: number;
}

export interface TriggerFrequencyItem {
  category: StressCategoryValue;
  label: string;
  count: number;
}

export interface BurnoutAnalyticsSummary {
  dailySeries: DailyWellbeingPoint[];
  triggerFrequency: TriggerFrequencyItem[];
  totals: {
    focusMinutes: number;
    breakMinutes: number;
    somaticResets: number;
    completedTasks: number;
    openHighLoadTasks: number;
    reflectionsCount: number;
    overwhelmEvents: number;
    avgEnergy: number | null;
    recoveryRatioPercent: number;
  };
  burnoutRisk: {
    score: number; // 0-100
    level: "Low" | "Moderate" | "Elevated";
    headline: string;
    signals: string[];
    recommendations: string[];
  };
  hasData: boolean;
}

interface EnergyInput {
  level: number;
  recordedAt: Date;
}

interface SessionInput {
  type: "FOCUS" | "BREAK" | "SOMATIC_RESET";
  actualSeconds: number;
  interruptedByOverwhelm: boolean;
  completedAt: Date;
}

interface ReflectionInput {
  triggerCategory: StressCategoryValue;
  createdAt: Date;
}

interface TaskInput {
  status: "TODO" | "IN_PROGRESS" | "COMPLETED";
  cognitiveLoad: "LOW" | "MEDIUM" | "HIGH";
  completedAt: Date | null;
}

function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatShortDay(date: Date): string {
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

/**
 * Computes 7-day Focus vs. Break analytics, energy trends, stress trigger breakdown,
 * and an explainable Burnout Early-Warning Risk Score (SER-4).
 */
export function computeBurnoutAnalytics(params: {
  energyCheckIns: EnergyInput[];
  focusSessions: SessionInput[];
  reflections: ReflectionInput[];
  tasks: TaskInput[];
  now?: Date;
}): BurnoutAnalyticsSummary {
  const now = params.now ?? new Date();
  const buckets = new Map<
    string,
    {
      dateKey: string;
      label: string;
      focusSeconds: number;
      breakSeconds: number;
      energyValues: number[];
      overwhelmCount: number;
    }
  >();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - offset);
    const key = toLocalDateKey(d);
    buckets.set(key, {
      dateKey: key,
      label: offset === 0 ? "Today" : formatShortDay(d),
      focusSeconds: 0,
      breakSeconds: 0,
      energyValues: [],
      overwhelmCount: 0,
    });
  }

  let totalFocusSeconds = 0;
  let totalBreakSeconds = 0;
  let somaticResets = 0;
  let overwhelmEvents = 0;

  for (const s of params.focusSessions) {
    const key = toLocalDateKey(s.completedAt);
    const bucket = buckets.get(key);
    if (s.type === "FOCUS") {
      totalFocusSeconds += s.actualSeconds;
      if (bucket) bucket.focusSeconds += s.actualSeconds;
    } else {
      totalBreakSeconds += s.actualSeconds;
      if (s.type === "SOMATIC_RESET") somaticResets += 1;
      if (bucket) bucket.breakSeconds += s.actualSeconds;
    }
    if (s.interruptedByOverwhelm) {
      overwhelmEvents += 1;
      if (bucket) bucket.overwhelmCount += 1;
    }
  }

  const allEnergyValues: number[] = [];
  for (const e of params.energyCheckIns) {
    allEnergyValues.push(e.level);
    const key = toLocalDateKey(e.recordedAt);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.energyValues.push(e.level);
    }
  }

  const triggerCounts = new Map<StressCategoryValue, number>();
  for (const r of params.reflections) {
    triggerCounts.set(
      r.triggerCategory,
      (triggerCounts.get(r.triggerCategory) ?? 0) + 1,
    );
  }

  const triggerFrequency: TriggerFrequencyItem[] = STRESS_CATEGORIES.map((c) => ({
    category: c.value,
    label: c.label,
    count: triggerCounts.get(c.value) ?? 0,
  }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);

  const dailySeries: DailyWellbeingPoint[] = Array.from(buckets.values()).map((b) => ({
    dateKey: b.dateKey,
    label: b.label,
    focusMinutes: Math.round(b.focusSeconds / 60),
    breakMinutes: Math.round(b.breakSeconds / 60),
    avgEnergy:
      b.energyValues.length > 0
        ? Number(
            (
              b.energyValues.reduce((acc, v) => acc + v, 0) / b.energyValues.length
            ).toFixed(1),
          )
        : null,
    overwhelmCount: b.overwhelmCount,
  }));

  const focusMinutes = Math.round(totalFocusSeconds / 60);
  const breakMinutes = Math.round(totalBreakSeconds / 60);
  const totalActiveMinutes = focusMinutes + breakMinutes;
  const recoveryRatioPercent =
    totalActiveMinutes > 0
      ? Math.round((breakMinutes / totalActiveMinutes) * 100)
      : 0;

  const avgEnergy =
    allEnergyValues.length > 0
      ? Number(
          (
            allEnergyValues.reduce((acc, v) => acc + v, 0) / allEnergyValues.length
          ).toFixed(1),
        )
      : null;

  const completedTasks = params.tasks.filter((t) => t.status === "COMPLETED").length;
  const openHighLoadTasks = params.tasks.filter(
    (t) => t.status !== "COMPLETED" && t.cognitiveLoad === "HIGH",
  ).length;

  const hasData =
    params.energyCheckIns.length > 0 ||
    params.focusSessions.length > 0 ||
    params.reflections.length > 0;

  // Transparent, explainable burnout risk score (0-100)
  let score = 18;
  const signals: string[] = [];
  const recommendations: string[] = [];

  if (avgEnergy !== null) {
    if (avgEnergy <= 2.2) {
      score += 34;
      signals.push(`Average mental energy is low (${avgEnergy}/5) across recent check-ins.`);
      recommendations.push(
        "Keep high-cognitive-load tasks deferred until your check-in returns to 3/5 or above.",
      );
    } else if (avgEnergy <= 3.1) {
      score += 18;
      signals.push(`Mental energy is hovering in the middle (${avgEnergy}/5).`);
      recommendations.push(
        "Protect one restorative 8-minute somatic break after every deep-work block.",
      );
    } else {
      score -= 6;
      signals.push(`Healthy average energy baseline (${avgEnergy}/5).`);
    }
  }

  if (focusMinutes >= 45) {
    if (recoveryRatioPercent < 12) {
      score += 26;
      signals.push(
        `Recovery ratio is tight (${recoveryRatioPercent}% break time vs. ${focusMinutes}m focused).`,
      );
      recommendations.push(
        "Aim for at least 15–20% recovery time using the Guided Somatic Timer between sprints.",
      );
    } else if (recoveryRatioPercent < 18) {
      score += 10;
      signals.push(`Moderate recovery ratio (${recoveryRatioPercent}% break balance).`);
    } else {
      score -= 8;
      signals.push(
        `Strong focus-to-recovery rhythm (${recoveryRatioPercent}% intentional break time).`,
      );
    }
  }

  if (overwhelmEvents >= 2 || params.reflections.length >= 4) {
    score += 22;
    signals.push(
      `${overwhelmEvents} overwhelm pause(s) and ${params.reflections.length} stress check-ins logged this week.`,
    );
    const topTrigger = triggerFrequency[0];
    if (topTrigger) {
      recommendations.push(
        `Your top stress trigger is ${topTrigger.label} — try breaking tasks into 10-minute CBT micro-actions earlier.`,
      );
    }
  } else if (overwhelmEvents === 1) {
    score += 10;
    signals.push("1 overwhelm pause logged — good job intervening early.");
  }

  if (openHighLoadTasks >= 3 && (avgEnergy ?? 3) <= 2.8) {
    score += 12;
    signals.push(
      `${openHighLoadTasks} unfinished High-Load tasks while energy is below 3/5.`,
    );
    recommendations.push(
      "Use Energy-Based Planner to clear 1–2 Low-Load wins before touching heavy backlog items.",
    );
  }

  score = Math.max(5, Math.min(98, Math.round(score)));

  let level: "Low" | "Moderate" | "Elevated" = "Low";
  let headline = "Sustainable rhythm — your focus and recovery are well-balanced.";
  if (score >= 65) {
    level = "Elevated";
    headline = "Early burnout signals detected — prioritize recovery and smaller steps today.";
  } else if (score >= 38) {
    level = "Moderate";
    headline = "Mild strain building — honor scheduled breaks before fatigue compounds.";
  }

  if (recommendations.length === 0) {
    recommendations.push(
      "Maintain your current pace: check in with your energy each morning and keep using 60-second eye resets.",
    );
  }

  return {
    dailySeries,
    triggerFrequency,
    totals: {
      focusMinutes,
      breakMinutes,
      somaticResets,
      completedTasks,
      openHighLoadTasks,
      reflectionsCount: params.reflections.length,
      overwhelmEvents,
      avgEnergy,
      recoveryRatioPercent,
    },
    burnoutRisk: {
      score,
      level,
      headline,
      signals: signals.length > 0 ? signals : ["Log energy check-ins and focus sessions to generate personal burnout insights."],
      recommendations,
    },
    hasData,
  };
}

export type CognitiveLoadLevel = "LOW" | "MEDIUM" | "HIGH";
export type TaskStatusValue = "TODO" | "IN_PROGRESS" | "COMPLETED";

export interface PlannerTaskItem {
  id: string;
  title: string;
  notes: string | null;
  cognitiveLoad: CognitiveLoadLevel;
  estimatedMinutes: number;
  status: TaskStatusValue;
  isMicroAction: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface EnergyProfile {
  level: number;
  label: string;
  tone: "depleted" | "gentle" | "balanced" | "focused" | "peak";
  summary: string;
  breakIntervalMinutes: number;
  breakDurationMinutes: number;
  maxRecommendedHighLoad: number;
}

export interface ScheduledTaskBlock {
  kind: "TASK";
  id: string;
  task: PlannerTaskItem;
  priorityRank: number;
  rationale: string;
}

export interface ScheduledBreakBlock {
  kind: "BREAK";
  id: string;
  title: string;
  durationMinutes: number;
  breakType: "breathing" | "eye_rest" | "stretch";
  rationale: string;
}

export type ScheduleBlock = ScheduledTaskBlock | ScheduledBreakBlock;

export interface AdaptivePlan {
  profile: EnergyProfile;
  blocks: ScheduleBlock[];
  deferredHighLoad: PlannerTaskItem[];
  totalPlannedFocusMinutes: number;
  totalPlannedBreakMinutes: number;
}

const ENERGY_PROFILES: Record<number, EnergyProfile> = {
  1: {
    level: 1,
    label: "Depleted",
    tone: "depleted",
    summary:
      "Your nervous system needs protection. Heavy cognitive tasks are sheltered while micro-actions and light wins stay on top, paired with restorative breaks every 25 minutes.",
    breakIntervalMinutes: 25,
    breakDurationMinutes: 10,
    maxRecommendedHighLoad: 0,
  },
  2: {
    level: 2,
    label: "Low Energy",
    tone: "gentle",
    summary:
      "Energy is running low. Low-load tasks and CBT micro-actions are prioritized first; heavy work is set aside to prevent burnout, with mandatory breaks every 25 minutes.",
    breakIntervalMinutes: 25,
    breakDurationMinutes: 8,
    maxRecommendedHighLoad: 0,
  },
  3: {
    level: 3,
    label: "Steady Rhythm",
    tone: "balanced",
    summary:
      "Balanced capacity today. Medium-load momentum builders come first, followed by at most one deep-focus block and breaks every 35 minutes.",
    breakIntervalMinutes: 35,
    breakDurationMinutes: 7,
    maxRecommendedHighLoad: 1,
  },
  4: {
    level: 4,
    label: "Clear & Focused",
    tone: "focused",
    summary:
      "Strong mental clarity. Your highest-impact deep work is scheduled up front while focus is sharp, paired with recovery intervals every 45 minutes.",
    breakIntervalMinutes: 45,
    breakDurationMinutes: 7,
    maxRecommendedHighLoad: 3,
  },
  5: {
    level: 5,
    label: "Peak Clarity",
    tone: "peak",
    summary:
      "Peak cognitive energy. Complex creative and analytical tasks lead your queue while lighter tasks serve as cool-downs, with breaks every 45 minutes to sustain flow.",
    breakIntervalMinutes: 45,
    breakDurationMinutes: 5,
    maxRecommendedHighLoad: 4,
  },
};

export function getEnergyProfile(rawLevel: number): EnergyProfile {
  const clamped = Math.max(1, Math.min(5, Math.round(rawLevel || 3)));
  return ENERGY_PROFILES[clamped] ?? ENERGY_PROFILES[3];
}

function getTaskScore(task: PlannerTaskItem, energyLevel: number): number {
  const activeBoost = task.status === "IN_PROGRESS" ? 120 : 0;
  const microBoost = task.isMicroAction ? (energyLevel <= 2 ? 90 : 35) : 0;

  if (energyLevel <= 2) {
    const loadWeight: Record<CognitiveLoadLevel, number> = {
      LOW: 80,
      MEDIUM: 40,
      HIGH: 0,
    };
    const shortBoost = task.estimatedMinutes <= 20 ? 15 : 0;
    return activeBoost + microBoost + loadWeight[task.cognitiveLoad] + shortBoost;
  }

  if (energyLevel === 3) {
    const loadWeight: Record<CognitiveLoadLevel, number> = {
      MEDIUM: 75,
      LOW: 60,
      HIGH: 45,
    };
    return activeBoost + microBoost + loadWeight[task.cognitiveLoad];
  }

  // Energy 4-5: front-load high cognitive load deep work
  const loadWeight: Record<CognitiveLoadLevel, number> = {
    HIGH: 95,
    MEDIUM: 60,
    LOW: 30,
  };
  return activeBoost + microBoost + loadWeight[task.cognitiveLoad];
}

function buildRationale(task: PlannerTaskItem, energyLevel: number): string {
  if (task.status === "IN_PROGRESS") {
    return "Currently in progress — finish or pause cleanly to avoid context-switching cost.";
  }
  if (task.isMicroAction) {
    return "Micro-action from CBT check-in — small, concrete step to rebuild momentum.";
  }
  if (energyLevel <= 2) {
    return task.cognitiveLoad === "LOW"
      ? "Low cognitive load — safe win while your energy is recovering."
      : "Moderate load — keep pace gentle and honor the scheduled break.";
  }
  if (energyLevel === 3) {
    if (task.cognitiveLoad === "HIGH") {
      return "Capped to one deep-work block at steady energy — follow with a full break.";
    }
    return "Matches your steady focus rhythm without over-taxing working memory.";
  }
  if (task.cognitiveLoad === "HIGH") {
    return "Scheduled during peak clarity — tackle complex work before mental fatigue sets in.";
  }
  return "Great transitional or cool-down task after heavier deep work.";
}

const BREAK_ROTATION: Array<{
  title: string;
  breakType: "breathing" | "eye_rest" | "stretch";
  rationale: string;
}> = [
  {
    title: "Guided Box Breathing & Eye Reset",
    breakType: "breathing",
    rationale: "Lowers sympathetic arousal and relaxes ciliary eye muscles (20-20-20 rule).",
  },
  {
    title: "20-20-20 Gaze Shift & Hydration Pause",
    breakType: "eye_rest",
    rationale: "Counteracts digital eye strain after sustained screen focus.",
  },
  {
    title: "Shoulder Unclench & Somatic Stretch",
    breakType: "stretch",
    rationale: "Releases neck and jaw tension accumulated during deep work.",
  },
];

/**
 * Rule-based Energy-Adaptive Task & Break Planner (SER-1).
 * Automatically reorders open tasks by current energy (1-5), shields high-load
 * tasks when depleted (energy 1-2), and inserts mandatory recovery breaks.
 */
export function buildAdaptivePlan(
  tasks: PlannerTaskItem[],
  energyLevel: number,
): AdaptivePlan {
  const profile = getEnergyProfile(energyLevel);
  const openTasks = tasks.filter((t) => t.status !== "COMPLETED");

  const sorted = [...openTasks].sort((a, b) => {
    const scoreDiff = getTaskScore(b, profile.level) - getTaskScore(a, profile.level);
    if (scoreDiff !== 0) return scoreDiff;
    return a.estimatedMinutes - b.estimatedMinutes;
  });

  const activeQueue: PlannerTaskItem[] = [];
  const deferredHighLoad: PlannerTaskItem[] = [];
  let highLoadScheduled = 0;

  for (const task of sorted) {
    if (task.cognitiveLoad === "HIGH" && task.status !== "IN_PROGRESS") {
      if (highLoadScheduled >= profile.maxRecommendedHighLoad) {
        deferredHighLoad.push(task);
        continue;
      }
      highLoadScheduled += 1;
    }
    activeQueue.push(task);
  }

  const blocks: ScheduleBlock[] = [];
  let accumulatedWorkMinutes = 0;
  let totalPlannedFocusMinutes = 0;
  let totalPlannedBreakMinutes = 0;
  let breakIndex = 0;

  activeQueue.forEach((task, idx) => {
    blocks.push({
      kind: "TASK",
      id: `task-block-${task.id}`,
      task,
      priorityRank: idx + 1,
      rationale: buildRationale(task, profile.level),
    });

    const duration = Math.max(5, task.estimatedMinutes || 25);
    accumulatedWorkMinutes += duration;
    totalPlannedFocusMinutes += duration;

    const hasMoreTasks = idx < activeQueue.length - 1;
    const shouldInsertBreak =
      accumulatedWorkMinutes >= profile.breakIntervalMinutes ||
      (task.cognitiveLoad === "HIGH" && hasMoreTasks);

    if (shouldInsertBreak) {
      const template = BREAK_ROTATION[breakIndex % BREAK_ROTATION.length];
      blocks.push({
        kind: "BREAK",
        id: `break-block-${idx}`,
        title: template.title,
        durationMinutes: profile.breakDurationMinutes,
        breakType: template.breakType,
        rationale: template.rationale,
      });
      totalPlannedBreakMinutes += profile.breakDurationMinutes;
      accumulatedWorkMinutes = 0;
      breakIndex += 1;
    }
  });

  return {
    profile,
    blocks,
    deferredHighLoad,
    totalPlannedFocusMinutes,
    totalPlannedBreakMinutes,
  };
}

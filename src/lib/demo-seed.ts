import { prisma } from "@/lib/prisma";

export const DEMO_ACCOUNT = {
  name: "Maya Lin (Demo)",
  email: "demo@sereva.app",
  password: "SerevaDemo2027!",
} as const;

function daysAgo(days: number, hour: number, minute = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function minutesAgo(minutes: number): Date {
  return new Date(Date.now() - minutes * 60 * 1000);
}

/**
 * Populates 7 days of realistic digital wellbeing data so judges and new users
 * can immediately experience Sereva's Planner, Timer, CBT Reframing, and Analytics.
 */
export async function seedDemoDataForUser(
  userId: string,
  options: { reset?: boolean } = {},
) {
  if (options.reset) {
    await prisma.$transaction([
      prisma.focusSession.deleteMany({ where: { userId } }),
      prisma.cbtReflection.deleteMany({ where: { userId } }),
      prisma.task.deleteMany({ where: { userId } }),
      prisma.energyCheckIn.deleteMany({ where: { userId } }),
    ]);
  } else {
    const existingCount = await prisma.task.count({ where: { userId } });
    if (existingCount > 0) {
      return { seeded: false };
    }
  }

  // 1. Seven-day energy trajectory (ending at 2/5 today so Energy-Based Planner immediately demonstrates protection)
  await prisma.energyCheckIn.createMany({
    data: [
      { userId, level: 4, note: "Fresh morning start after good sleep", recordedAt: daysAgo(6, 9, 0) },
      { userId, level: 4, note: "Steady focus after morning walk", recordedAt: daysAgo(5, 9, 30) },
      { userId, level: 3, note: "Back-to-back lectures, slightly tired", recordedAt: daysAgo(4, 10, 15) },
      { userId, level: 3, note: "Midweek sprint push", recordedAt: daysAgo(3, 9, 45) },
      { userId, level: 2, note: "Late-night debugging caused screen fatigue", recordedAt: daysAgo(2, 11, 0) },
      { userId, level: 3, note: "Recovered slightly with longer lunch break", recordedAt: daysAgo(1, 9, 20) },
      { userId, level: 2, note: "Heavy deadline week — keeping pace gentle today", recordedAt: minutesAgo(45) },
    ],
  });

  // 2. Tasks across Low / Medium / High cognitive loads
  const task1 = await prisma.task.create({
    data: {
      userId,
      title: "Organize research notes & clean open browser tabs",
      notes: "Quick 15-min tidy-up to lower visual clutter before deeper work.",
      cognitiveLoad: "LOW",
      estimatedMinutes: 15,
      status: "TODO",
      isMicroAction: false,
      createdAt: daysAgo(1, 14, 0),
    },
  });

  const task2 = await prisma.task.create({
    data: {
      userId,
      title: "Draft 3 bullet points for project demo storyboard",
      notes: "Added from CBT micro-check-in to break perfectionism paralysis.",
      cognitiveLoad: "LOW",
      estimatedMinutes: 10,
      status: "TODO",
      isMicroAction: true,
      createdAt: minutesAgo(50),
    },
  });

  const task3 = await prisma.task.create({
    data: {
      userId,
      title: "Refine mobile navigation spacing and accessible contrast",
      notes: "Check 375px viewport and keyboard focus states.",
      cognitiveLoad: "MEDIUM",
      estimatedMinutes: 25,
      status: "TODO",
      isMicroAction: false,
      createdAt: daysAgo(1, 10, 0),
    },
  });

  const task4 = await prisma.task.create({
    data: {
      userId,
      title: "Architect full system benchmark & API stress-test report",
      notes: "Deep analytical task — best tackled when energy reaches 4/5 or above.",
      cognitiveLoad: "HIGH",
      estimatedMinutes: 45,
      status: "TODO",
      isMicroAction: false,
      createdAt: daysAgo(2, 15, 0),
    },
  });

  await prisma.task.create({
    data: {
      userId,
      title: "Write database migration rollback verification tests",
      notes: "High concentration required; keep sheltered if fatigued.",
      cognitiveLoad: "HIGH",
      estimatedMinutes: 40,
      status: "TODO",
      isMicroAction: false,
      createdAt: daysAgo(1, 16, 0),
    },
  });

  const completedTask1 = await prisma.task.create({
    data: {
      userId,
      title: "Finalize color palette & typography tokens",
      notes: "Warm botanical palette verified for WCAG AA contrast.",
      cognitiveLoad: "MEDIUM",
      estimatedMinutes: 30,
      status: "COMPLETED",
      completedAt: daysAgo(2, 14, 30),
      createdAt: daysAgo(3, 9, 0),
    },
  });

  const completedTask2 = await prisma.task.create({
    data: {
      userId,
      title: "Review SDG 3 digital wellbeing alignment notes",
      notes: "Mapped core features directly to burnout prevention outcomes.",
      cognitiveLoad: "LOW",
      estimatedMinutes: 20,
      status: "COMPLETED",
      completedAt: daysAgo(1, 11, 20),
      createdAt: daysAgo(2, 9, 0),
    },
  });

  // 3. Focus, Break & Somatic Reset sessions over 7 days
  await prisma.focusSession.createMany({
    data: [
      { userId, taskId: completedTask1.id, type: "FOCUS", plannedMinutes: 45, actualSeconds: 2700, ambientSound: "forest_wind", interruptedByOverwhelm: false, startedAt: daysAgo(6, 9, 15), completedAt: daysAgo(6, 10, 0) },
      { userId, taskId: null, type: "BREAK", plannedMinutes: 8, actualSeconds: 480, ambientSound: "rain", interruptedByOverwhelm: false, startedAt: daysAgo(6, 10, 0), completedAt: daysAgo(6, 10, 8) },
      { userId, taskId: completedTask1.id, type: "FOCUS", plannedMinutes: 40, actualSeconds: 2400, ambientSound: "brown_noise", interruptedByOverwhelm: false, startedAt: daysAgo(5, 10, 0), completedAt: daysAgo(5, 10, 40) },
      { userId, taskId: null, type: "BREAK", plannedMinutes: 10, actualSeconds: 600, ambientSound: "rain", interruptedByOverwhelm: false, startedAt: daysAgo(5, 10, 40), completedAt: daysAgo(5, 10, 50) },
      { userId, taskId: task3.id, type: "FOCUS", plannedMinutes: 35, actualSeconds: 2100, ambientSound: "rain", interruptedByOverwhelm: false, startedAt: daysAgo(4, 13, 0), completedAt: daysAgo(4, 13, 35) },
      { userId, taskId: null, type: "BREAK", plannedMinutes: 5, actualSeconds: 300, ambientSound: "none", interruptedByOverwhelm: false, startedAt: daysAgo(4, 13, 35), completedAt: daysAgo(4, 13, 40) },
      { userId, taskId: task4.id, type: "FOCUS", plannedMinutes: 45, actualSeconds: 2700, ambientSound: "brown_noise", interruptedByOverwhelm: false, startedAt: daysAgo(3, 14, 0), completedAt: daysAgo(3, 14, 45) },
      { userId, taskId: task4.id, type: "FOCUS", plannedMinutes: 30, actualSeconds: 1800, ambientSound: "brown_noise", interruptedByOverwhelm: true, startedAt: daysAgo(2, 11, 15), completedAt: daysAgo(2, 11, 45) },
      { userId, taskId: null, type: "SOMATIC_RESET", plannedMinutes: 2, actualSeconds: 120, ambientSound: "rain", interruptedByOverwhelm: false, startedAt: daysAgo(2, 11, 45), completedAt: daysAgo(2, 11, 47) },
      { userId, taskId: completedTask2.id, type: "FOCUS", plannedMinutes: 35, actualSeconds: 2100, ambientSound: "forest_wind", interruptedByOverwhelm: false, startedAt: daysAgo(1, 10, 0), completedAt: daysAgo(1, 10, 35) },
      { userId, taskId: null, type: "BREAK", plannedMinutes: 10, actualSeconds: 600, ambientSound: "forest_wind", interruptedByOverwhelm: false, startedAt: daysAgo(1, 10, 35), completedAt: daysAgo(1, 10, 45) },
      { userId, taskId: task1.id, type: "FOCUS", plannedMinutes: 25, actualSeconds: 1500, ambientSound: "rain", interruptedByOverwhelm: true, startedAt: minutesAgo(38), completedAt: minutesAgo(13) },
      { userId, taskId: null, type: "SOMATIC_RESET", plannedMinutes: 1, actualSeconds: 60, ambientSound: "rain", interruptedByOverwhelm: false, startedAt: minutesAgo(13), completedAt: minutesAgo(12) },
      { userId, taskId: task2.id, type: "BREAK", plannedMinutes: 8, actualSeconds: 480, ambientSound: "forest_wind", interruptedByOverwhelm: false, startedAt: minutesAgo(12), completedAt: minutesAgo(4) },
    ],
  });

  // 4. CBT Reflections across realistic stress triggers
  await prisma.cbtReflection.createMany({
    data: [
      {
        userId,
        triggerCategory: "DEADLINE_PRESSURE",
        complaint: "Everything is due in two weeks and I feel like I am falling behind on all fronts.",
        thoughtPattern: "Catastrophizing & Urgency Tunneling",
        reframing:
          "Viewing two weeks of deliverables as one single emergency overwhelms your nervous system. You only need to advance today's smallest meaningful milestone to stay steadily on track.",
        microActionTitle: "List the top 2 essential deliverables for today and park the rest",
        source: "ai",
        addedToPlanner: true,
        createdAt: daysAgo(4, 15, 20),
      },
      {
        userId,
        triggerCategory: "INFORMATION_OVERLOAD",
        complaint: "I have 24 tabs open comparing libraries and I can't even start coding anymore.",
        thoughtPattern: "Analysis Paralysis & Cognitive Saturation",
        reframing:
          "Gathering endless options tricks your brain into feeling productive while draining decision energy. Picking one solid approach and testing it for 15 minutes creates real feedback.",
        microActionTitle: "Close all research tabs except one reference doc and run a 10-min test",
        source: "ai",
        addedToPlanner: true,
        createdAt: daysAgo(3, 16, 10),
      },
      {
        userId,
        triggerCategory: "FATIGUE",
        complaint: "My eyes hurt and my thoughts feel foggy, yet I feel guilty stepping away from the screen.",
        thoughtPattern: "Productivity Guilt Under Exhaustion",
        reframing:
          "Pushing through heavy screen fatigue slows your accuracy and increases errors. Taking a purposeful 8-minute somatic break restores clarity faster than forcing another distracted hour.",
        microActionTitle: "Complete a 60-second eye reset and drink a glass of water away from the desk",
        source: "ai",
        addedToPlanner: true,
        createdAt: daysAgo(2, 11, 50),
      },
      {
        userId,
        triggerCategory: "PERFECTIONISM",
        complaint: "I keep rewriting the demo script because it doesn't sound impressive enough yet.",
        thoughtPattern: "All-or-Nothing Thinking",
        reframing:
          "An unpolished outline is a normal intermediate step, not a sign of low quality. Getting three honest bullet points down first makes refining far easier than polishing an empty page.",
        microActionTitle: "Draft 3 bullet points for project demo storyboard",
        source: "ai",
        addedToPlanner: true,
        createdAt: minutesAgo(55),
      },
    ],
  });

  return { seeded: true };
}

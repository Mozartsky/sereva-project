import { z } from "zod";

export const STRESS_CATEGORIES = [
  {
    value: "DEADLINE_PRESSURE",
    label: "Deadline Pressure",
    description: "Too many due dates closing in at once",
  },
  {
    value: "PERFECTIONISM",
    label: "Perfectionism",
    description: "Afraid the work won't be good enough to start or finish",
  },
  {
    value: "INFORMATION_OVERLOAD",
    label: "Information Overload",
    description: "Too many tabs, messages, or requirements at once",
  },
  {
    value: "FATIGUE",
    label: "Mental Fatigue",
    description: "Brain fog, eye strain, or feeling running on empty",
  },
  {
    value: "IMPOSTOR_SYNDROME",
    label: "Self-Doubt",
    description: "Feeling behind or doubting your own capability",
  },
  {
    value: "UNCLEAR_DIRECTION",
    label: "Unclear Next Step",
    description: "Not knowing where to begin on a big task",
  },
] as const;

export type StressCategoryValue = (typeof STRESS_CATEGORIES)[number]["value"];

const cbtResponseSchema = z.object({
  thoughtPattern: z.string().min(2).max(120),
  reframing: z.string().min(10).max(700),
  microActionTitle: z.string().min(4).max(140),
  compassionateNote: z.string().min(4).max(260).optional(),
  estimatedMinutes: z.number().int().min(3).max(20).optional(),
});

export interface CbtReframingResult {
  thoughtPattern: string;
  reframing: string;
  microActionTitle: string;
  compassionateNote: string;
  estimatedMinutes: number;
  source: "ai" | "fallback";
}

const FALLBACK_BY_CATEGORY: Record<
  StressCategoryValue,
  Omit<CbtReframingResult, "source">
> = {
  DEADLINE_PRESSURE: {
    thoughtPattern: "Catastrophizing & Urgency Tunneling",
    reframing:
      "When multiple deadlines crowd together, the brain treats all of them as one giant crisis. You do not have to finish everything in this hour — completing one small, bounded slice immediately shrinks the pressure and proves you are moving forward.",
    microActionTitle: "Outline only the first 3 bullet points of your most urgent deliverable",
    compassionateNote:
      "Progress beats panic. One calm 10-minute block creates real momentum.",
    estimatedMinutes: 10,
  },
  PERFECTIONISM: {
    thoughtPattern: "All-or-Nothing Thinking",
    reframing:
      "Waiting for flawless work turns starting into a threat. A rough first version is not failure — it is raw clay you can shape later. Shipping an imperfect draft gives you something real to refine.",
    microActionTitle: "Draft an intentionally rough 10-minute version without editing",
    compassionateNote: "Done and editable is infinitely better than perfect and stuck.",
    estimatedMinutes: 10,
  },
  INFORMATION_OVERLOAD: {
    thoughtPattern: "Cognitive Saturation",
    reframing:
      "Having twenty open threads makes your brain try to hold everything in working memory at once. Closing the noise and isolating a single source of truth immediately restores clarity.",
    microActionTitle: "Close extra tabs and write down the single goal for the next 15 minutes",
    compassionateNote: "You only need one clear signal right now, not every detail at once.",
    estimatedMinutes: 5,
  },
  FATIGUE: {
    thoughtPattern: "Productivity Guilt Under Exhaustion",
    reframing:
      "Forcing high-load work while mentally exhausted produces diminishing returns and deepens burnout. Switching to a gentle, low-friction step respects your biology while keeping your day intact.",
    microActionTitle: "Step away from the screen for 5 minutes, drink water, then review one light item",
    compassionateNote: "Rest is part of sustainable output, not a detour from it.",
    estimatedMinutes: 8,
  },
  IMPOSTOR_SYNDROME: {
    thoughtPattern: "Discounting the Positive & Emotional Reasoning",
    reframing:
      "Feeling uncertain does not mean you are incapable — it means you are working on something meaningful at the edge of your skill. Treat this step as a small experiment rather than a verdict on your worth.",
    microActionTitle: "Write 2 concrete facts you already understand about this problem",
    compassionateNote: "Curiosity dissolves self-doubt faster than self-criticism ever can.",
    estimatedMinutes: 10,
  },
  UNCLEAR_DIRECTION: {
    thoughtPattern: "Ambiguity Paralysis",
    reframing:
      "Staring at a vague problem triggers avoidance because the brain cannot predict effort. Naming the smallest observable next action breaks the fog without requiring the entire master plan.",
    microActionTitle: "Break the ambiguous task into 3 tiny 10-minute sub-steps on paper",
    compassionateNote: "Clarity usually appears after the first small move, not before it.",
    estimatedMinutes: 10,
  },
};

export function getFallbackReframing(
  category: StressCategoryValue,
): CbtReframingResult {
  const base = FALLBACK_BY_CATEGORY[category] ?? FALLBACK_BY_CATEGORY.DEADLINE_PRESSURE;
  return {
    ...base,
    source: "fallback",
  };
}

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return trimmed;
  }
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start !== -1 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  return trimmed;
}

/**
 * Generates a structured CBT cognitive reframing + 1 concrete micro-action (SER-5).
 * Calls the configured OpenAI-compatible server-side AI endpoint (Groq by default)
 * with strict JSON schema validation and an automatic CBT fallback so the UI never crashes.
 */
export async function generateCognitiveReframing(input: {
  triggerCategory: StressCategoryValue;
  complaint: string;
}): Promise<CbtReframingResult> {
  const apiKey = process.env.AI_API_KEY;
  const baseUrl = (process.env.AI_BASE_URL || "https://api.groq.com/openai/v1").replace(
    /\/+$/,
    "",
  );
  const model = process.env.AI_MODEL || "openai/gpt-oss-120b";

  if (!apiKey) {
    return getFallbackReframing(input.triggerCategory);
  }

  const categoryLabel =
    STRESS_CATEGORIES.find((c) => c.value === input.triggerCategory)?.label ??
    input.triggerCategory;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14_000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.45,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: [
              "You are Sereva's gentle, evidence-based Cognitive Behavioral Therapy (CBT) micro-coach for students and knowledge workers experiencing digital stress or burnout.",
              "Return ONLY a valid JSON object matching this exact schema (no markdown, no extra keys):",
              "{",
              '  "thoughtPattern": "Short name of the cognitive distortion or stress pattern (2-6 words)",',
              '  "reframing": "2-3 warm, grounded, rational sentences offering a healthier perspective without toxic positivity",',
              '  "microActionTitle": "One ultra-concrete 5-to-15-minute low-friction task title that can be added straight to a to-do list (imperative verb, under 90 chars)",',
              '  "compassionateNote": "One brief grounding sentence (under 140 chars)",',
              '  "estimatedMinutes": 10',
              "}",
              "Keep language clear, warm, practical, and in English. Do not give medical diagnoses.",
            ].join("\n"),
          },
          {
            role: "user",
            content: `Stress trigger category: ${categoryLabel}\nUser reflection: "${input.complaint.trim()}"`,
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return getFallbackReframing(input.triggerCategory);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    const rawContent = payload.choices?.[0]?.message?.content;
    if (!rawContent) {
      return getFallbackReframing(input.triggerCategory);
    }

    const parsedJson = JSON.parse(extractJsonObject(rawContent));
    const validated = cbtResponseSchema.safeParse(parsedJson);
    if (!validated.success) {
      return getFallbackReframing(input.triggerCategory);
    }

    return {
      thoughtPattern: validated.data.thoughtPattern.trim(),
      reframing: validated.data.reframing.trim(),
      microActionTitle: validated.data.microActionTitle.trim(),
      compassionateNote:
        validated.data.compassionateNote?.trim() ||
        "One calm, concrete step is enough right now.",
      estimatedMinutes: validated.data.estimatedMinutes ?? 10,
      source: "ai",
    };
  } catch {
    return getFallbackReframing(input.triggerCategory);
  } finally {
    clearTimeout(timeout);
  }
}

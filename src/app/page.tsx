import {
  Activity,
  ArrowRight,
  Brain,
  CheckCircle2,
  Leaf,
  ShieldCheck,
  Sparkles,
  Timer,
  Wind,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { DemoLaunchButton } from "@/components/auth/demo-launch-button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { SerevaLogo } from "@/components/brand/sereva-logo";
import { getServerSession } from "@/lib/session";

async function HeaderAuthActions() {
  const session = await getServerSession();

  if (session?.user) {
    return (
      <div className="flex items-center gap-2.5">
        <Link
          href="/workspace"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-sage px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-sage-deep"
        >
          <span>Open Workspace</span>
          <ArrowRight className="size-4" />
        </Link>
        <SignOutButton />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <Link
        href="/login"
        className="inline-flex min-h-10 items-center justify-center rounded-xl px-4 text-sm font-medium text-ink-soft transition-colors hover:bg-oat hover:text-ink"
      >
        Sign in
      </Link>
      <Link
        href="/register"
        className="inline-flex min-h-10 items-center justify-center rounded-xl bg-sage px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-sage-deep"
      >
        Get started
      </Link>
    </div>
  );
}

async function HeroPrimaryActions() {
  const session = await getServerSession();

  if (session?.user) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/workspace"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-sage px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sage-deep"
        >
          <span>Continue to Workspace ({session.user.name.split(" ")[0]})</span>
          <ArrowRight className="size-4" />
        </Link>
        <Link
          href="/workspace/analytics"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-linen bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-oat"
        >
          View Burnout Analytics
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-start gap-3">
      <DemoLaunchButton
        variant="primary"
        label="Launch Demo Workspace (1-Click)"
      />
      <Link
        href="/register"
        className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-linen bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-oat"
      >
        <span>Create Free Account</span>
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}

const PILLARS = [
  {
    code: "01",
    title: "Energy-Based Task & Break Planner",
    description:
      "Check in with your mental energy (1–5). Sereva's rule-based engine automatically shields heavy tasks when you're depleted and weaves restorative breaks between work blocks.",
    icon: Leaf,
    badge: "Adaptive Scheduling",
  },
  {
    code: "02",
    title: "Guided Deep-Work & Somatic Timer",
    description:
      "Enter a quiet fullscreen forest sanctuary with pure Web Audio API ambient soundscapes, animated 60-second breathing & eye-rest guides, and an instant 'Feeling Overwhelmed' rescue.",
    icon: Timer,
    badge: "Web Audio + SVG",
  },
  {
    code: "03",
    title: "Smart Cognitive Reframing (CBT)",
    description:
      "When stress spikes, complete a structured 60-second CBT check-in. Receive an empathetic cognitive reframe and 1 concrete micro-action you can add straight to your planner in one click.",
    icon: Brain,
    badge: "AI Micro-Check-in",
  },
  {
    code: "04",
    title: "Burnout Risk & Focus Analytics",
    description:
      "Visualize your 7-day focus-to-recovery ratio, daily mental energy trajectory, top stress triggers, and an explainable early-warning burnout score.",
    icon: Activity,
    badge: "Early Warning",
  },
];

export default function Home() {
  return (
    <div className="botanical-backdrop flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-linen/80 bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="rounded-xl">
            <SerevaLogo />
          </Link>

          <Suspense
            fallback={
              <div className="h-10 w-36 animate-pulse rounded-xl bg-oat" />
            }
          >
            <HeaderAuthActions />
          </Suspense>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-16 px-4 py-12 sm:px-6 lg:py-16">
        {/* Hero */}
        <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-sage/25 bg-sage-tint px-3.5 py-1.5 text-xs font-semibold text-sage-deep">
              <Sparkles className="size-3.5" />
              <span>SDG 3 · Good Health &amp; Digital Well-being</span>
            </div>

            <h1 className="font-serif text-4xl leading-[1.12] font-semibold tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">
              Work at the pace of your{" "}
              <span className="italic text-sage">human energy.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
              Manage cognitive energy, finish meaningful work, and calm digital
              stress in one active browser workspace — zero browser extensions,
              zero passive guilt charts, zero installations.
            </p>

            <Suspense
              fallback={
                <div className="h-12 w-64 animate-pulse rounded-xl bg-oat" />
              }
            >
              <HeroPrimaryActions />
            </Suspense>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-sage" />
                100% browser-native (no extensions)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-sage" />
                Evidence-based CBT + Somatic pauses
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Wind className="size-4 text-sage" />
                Live 7-day demo data included
              </span>
            </div>
          </div>

          {/* Bespoke Calm Botanical Preview Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-linen bg-surface p-6 shadow-md">
              <div className="flex items-center justify-between border-b border-linen pb-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                    Today&apos;s Energy Rhythm
                  </p>
                  <p className="mt-0.5 font-serif text-xl font-semibold text-ink">
                    2 / 5 · Low Energy Mode
                  </p>
                </div>
                <span className="rounded-full bg-amber-tint px-3 py-1 text-xs font-semibold text-amber-warm">
                  Burnout Shield On
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-3">
                <div className="rounded-2xl border border-sage/25 bg-sage-tint/70 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-wide text-sage-deep uppercase">
                      Priority #1 · Low Load · CBT Micro-Action
                    </span>
                    <span className="font-mono text-xs text-sage-deep">10m</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    Draft 3 bullet points for project demo storyboard
                  </p>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-dashed border-sage/40 bg-canvas px-3.5 py-2.5">
                  <span className="inline-flex size-7 items-center justify-center rounded-full bg-sage-tint text-sage-deep">
                    <Wind className="size-4" />
                  </span>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-ink">
                      Auto-Inserted Somatic &amp; Eye Reset
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      60s guided breathing + 20-20-20 gaze shift
                    </p>
                  </div>
                  <span className="font-mono text-xs font-medium text-sage-deep">
                    8m
                  </span>
                </div>

                <div className="rounded-2xl border border-terracotta/25 bg-terracotta-tint/65 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-wide text-terracotta uppercase">
                      Sheltered Until Energy ≥ 4/5
                    </span>
                    <span className="font-mono text-xs text-terracotta">45m</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-ink-soft line-through decoration-terracotta/40">
                    Architect full API stress-test benchmark report
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-2xl bg-oat/80 px-4 py-3 text-xs text-ink-soft">
                <span>Focus / Recovery Target</span>
                <span className="font-mono font-semibold text-ink">
                  25m focus · 8m reset
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Four Integrated Pillars */}
        <section className="flex flex-col gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-sage uppercase">
              Four Integrated Pillars
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              An active companion for sustainable output — not another guilt-inducing tracker.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.code}
                  className="group flex flex-col justify-between rounded-3xl border border-linen bg-surface p-6 shadow-2xs transition-all hover:border-sage/40 hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex size-11 items-center justify-center rounded-2xl border border-linen bg-sage-tint text-sage-deep">
                        <Icon className="size-5" />
                      </span>
                      <span className="rounded-full bg-oat px-3 py-1 text-xs font-semibold text-ink-soft">
                        {pillar.badge}
                      </span>
                    </div>
                    <h3 className="mt-5 font-serif text-xl font-semibold text-ink">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                      {pillar.description}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-linen/70 pt-4 text-xs font-medium text-ink-muted">
                    <span>Pillar {pillar.code}</span>
                    <span className="text-sage-deep">Integrated in Workspace</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* SDG 3 Impact Section */}
        <section className="rounded-3xl border border-sage/25 bg-[#1b2d25] p-8 text-[#f4f1ea] shadow-md sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#9fc3ad] uppercase">
                Aligned with UN Sustainable Development Goal 3
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
                Preventing digital burnout before exhaustion becomes chronic.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#cfdcd4] sm:text-base">
                Students and knowledge workers rarely burn out from a single bad
                day — they burn out by forcing high-load cognitive tasks at low
                mental energy without emotional regulation. Sereva bridges
                productivity with evidence-based CBT and somatic pauses in one
                quiet browser tab.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
              <DemoLaunchButton
                variant="secondary"
                label="Experience Demo Flow Now"
                className="w-full lg:w-auto"
              />
              <p className="text-xs text-[#a5bdb0]">
                Preloaded with 7 days of sessions &amp; CBT insights
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-linen bg-canvas/70 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-ink-muted sm:flex-row sm:px-6">
          <p>
            <strong className="font-semibold text-ink">Sereva</strong> · Active
            Digital Wellbeing Workspace
          </p>
          <p>
            Web Application Competition Techcomfest 2027 · Smart Lifestyle &amp;
            Digital Wellbeing (SDG 3)
          </p>
        </div>
      </footer>
    </div>
  );
}

# Sereva — Energy-Aligned Focus & Digital Wellbeing Workspace

> **"Work at the pace of your human energy."**

Built for **Web Application Competition — Techcomfest 2027 (Politeknik Negeri Semarang)** under **Sub-Theme 3: Smart Lifestyle & Digital Wellbeing (UN SDG 3 — Good Health and Well-being)**.

Sereva is an active, zero-installation browser workspace that pairs cognitive-load-aware task planning and calendar scheduling with distraction-free deep focus, procedural Web Audio API soundscapes, animated somatic breathing/eye resets, structured CBT cognitive reframing, and early-warning burnout analytics.

---

## Live Demo & Judge / Reviewer Access

- **Live Web App:** [https://sereva-project-beta.vercel.app/](https://sereva-project-beta.vercel.app/)
- **Credentials / Access:** **No special credentials are required.**
  1. Open [https://sereva-project-beta.vercel.app/](https://sereva-project-beta.vercel.app/) (or `/login`).
  2. Click **"Coba ruang kerja demo"** (**1-Click Demo Mode**).
  3. You will be signed in automatically into a pre-seeded 7-day workspace (`Nadia Putri (Demo)`) with sample tasks, energy logs, focus/break sessions, CBT reflections, and live burnout analytics.
  4. Alternatively, you can create a brand-new account anytime at `/register`.

---

## Core Features

1. **Energy-Based Task & Break Planner (`/workspace` · `SER-1`)**
   - Daily mental energy check-in (`1–5`) that dynamically reorders open tasks by cognitive load (`Ringan`, `Sedang`, `Berat`).
   - Automatic **Burnout Shield** shelters heavy-load tasks when energy is depleted (`1–2/5`) and inserts mandatory restorative breaks every 20–50 minutes.
   - Keyboard shortcut `N` opens the slide-over task drawer (`Esc` to close).
2. **Task Calendar & Due Dates (`/workspace/calendar` · `SER-14`)**
   - Monthly calendar grid with per-day agenda panel, quick task creation, unscheduled task assignment, undo-delete toast, and `ArrowLeft`/`ArrowRight` month navigation.
3. **Guided Deep-Work & Somatic Timer (`/workspace/focus` · `SER-6`)**
   - Distraction-free fullscreen forest sanctuary with countdown timer (`Space` to play/pause) and task linkage.
   - Pure browser-native **Web Audio API** ambient synthesizer (*Hujan Lembut*, *Derau Cokelat*, *Angin Hutan*).
   - Animated **4-4-4-4 Box Breathing** and **20-20-20 Eye Relaxation** guides triggered on break completion or via the **"Lagi kewalahan"** emergency rescue.
4. **Smart Cognitive Reframing — CBT AI (`/workspace/reframe` · `SER-5`)**
   - Structured CBT reflection form returning validated JSON (`thoughtPattern`, `reframing`, `microActionTitle`) via server-side OpenAI-compatible LLM integration (with a built-in evidence-based CBT fallback so the workspace never crashes).
   - **1-Click "Tambah ke perencana"** inserts the generated micro-action directly as a `Ringan` priority task.
5. **Burnout Risk & Focus Analytics Dashboard (`/workspace/analytics` · `SER-4`)**
   - 7-day Focus vs. Recovery ratio bar chart, daily mental energy trajectory area chart, dominant stress trigger breakdown, and an explainable `0–100` early-warning Burnout Risk Score.
6. **Authentication, Profile Settings & 1-Click Demo Mode (`/login`, `/register`, `/workspace/settings` · `SER-3`, `SER-11`)**
   - Email/password authentication and profile/password management powered by **Better Auth** + **Prisma v7 (PostgreSQL)**.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, React Compiler) & React 19
- **Styling & Motion:** Tailwind CSS v4 (bespoke *Calm Green Comfy* × Apple-HIG design system, zero templates), Motion, GSAP ScrollTrigger, Lenis
- **Database & ORM:** PostgreSQL (Neon Serverless in production) with Prisma v7 (`@prisma/adapter-pg`)
- **Authentication:** Better Auth (`@better-auth/prisma-adapter`)
- **Charts & Icons:** Recharts, Lucide React
- **Validation & AI:** Zod v4 + Server-side OpenAI-compatible JSON endpoint (with deterministic CBT fallback)

---

## Local Development Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Copy environment template and fill in your local values
cp .env.example .env.local

# 3. Generate Prisma Client & sync schema to PostgreSQL
pnpm db:push

# 4. Run development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Coba ruang kerja demo** to explore with preloaded 7-day data, or create a fresh account at `/register`.

> **Security Note:** Never commit `.env` or `.env.local`. All AI API calls run strictly server-side through Next.js Route Handlers.

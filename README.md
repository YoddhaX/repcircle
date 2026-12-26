# RepCircle

**Tagline:** *Every Rep Moves You Forward.*  
**Philosophy:** *No Pressure, Just Progress.*

RepCircle is a mobile-first, AI-powered social fitness web application built for beginners who want to build consistent fitness habits with friends—without the intimidation, guilt, or complex tracking of traditional fitness apps.

---

## Problem Statement

Many people want to get fit, but starting is much easier than staying consistent:
1. **Habit drop-off:** Beginners start with high motivation, miss a few days, and feel too discouraged to return.
2. **Boredom:** Repeating the same solo routine feels like a chore.
3. **Intimidation:** ~40–50% of beginners feel nervous about not knowing what to do.
4. **Isolation:** Nobody notices when you show up, and nobody notices when you stop.
5. **Tracking fatigue:** Complex calorie/macro logging fades quickly.

## Target Users

- **Beginners & Returning Movers (Ages 18–30):** People who want a supportive companion rather than a strict instructor, and who want to stay accountable with a small circle of friends in 5–20 minute daily sessions.

## Main Features

1. **Zero-Friction Onboarding (`/onboarding`):**
   - Establishes an anonymous Supabase session automatically (no visible login or signup wall).
   - Collects name, fitness level, goal, daily available minutes, workout location, and equipment, then generates a unique `REP-XXXXXX` invite code.
2. **Home Dashboard (`/dashboard`):**
   - Personalized greeting, today's recommended workout, current streak, daily active minutes, friends circle activity, group challenge progress, and AI companion tip.
3. **Workout Planner & Live Timer (`/workouts`, `/workouts/[id]`):**
   - Filterable by category (`Full Body`, `Upper Body`, `Lower Body`, `Core`, `Stretching`, `Cardio`), difficulty (`Beginner`, `Intermediate`), and duration (`5`, `10`, `15`, `20` min).
   - Interactive guided workout timer with Play/Pause, Next Exercise, rest intervals, and completion persistence to Supabase.
4. **Friends Circle (`/friends`):**
   - Shareable invite codes, friend request send/accept/reject, weekly activity feed, and one-tap motivational reactions (`🔥 Strong!`, `👏 Proud of you!`, `⚡ Keep going!`, `💚 RepCircle!`).
5. **Group Challenges (`/challenges`):**
   - Create or join challenges (including presets like *5-Day Consistency Challenge* and *100 Minutes Together*), track group progress bars, and view friendly leaderboards.
6. **Progress Tracking (`/progress`):**
   - Total workouts, total active minutes, current & best streaks, Recharts weekly bar chart, 30-day momentum area chart, and workout history.
7. **AI Fitness Companion (`/ai-coach`):**
   - Server-side LLM integration with safe, encouraging, beginner-friendly responses, missed-day resets, and deterministic fallback responses when offline or unconfigured. Never makes medical claims or recommends extreme diets.

## Technology Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Recharts, Lucide React
- **Backend:** Next.js Route Handlers, Server-side TypeScript, Service-layer architecture, Zod validation
- **Database & Auth:** Supabase PostgreSQL, `@supabase/supabase-js`, `@supabase/ssr`, Supabase Anonymous Authentication, Row Level Security (RLS)
- **AI:** Server-side OpenAI-compatible / Gemini LLM API with safe fallback
- **Deployment:** Vercel + Supabase + GitHub

## Database Architecture

Migrations are in [`supabase/migrations/`](./supabase/migrations) and seed data is in [`supabase/seed.sql`](./supabase/seed.sql):
- `profiles` — Guest user preferences & unique `invite_code`
- `workouts` & `exercises` — Categorized beginner/intermediate routines
- `workout_sessions` — Completed session logs
- `friendships` — Pending/accepted/rejected friend connections
- `challenges` & `challenge_members` — Group challenges and member progress
- `progress_entries` — Daily aggregated minutes & workouts
- `encouragements` — Friend-to-friend motivational reactions

## Security Implementation

- **Supabase Anonymous Auth** with HTTP-only SSR cookies via `@supabase/ssr`.
- **Row Level Security (RLS)** enabled on all 9 tables:
  - Users can only read/update their own private profile; invite code lookups use a `SECURITY DEFINER` RPC (`find_user_by_invite_code`) returning only `id`, `name`, and `fitness_level`.
  - Friends can only view each other's completed sessions and progress when `status = 'accepted'`.
  - Service role keys are never exposed to browser code.
- **Input validation & Rate Limiting:** All API routes validate payloads with Zod and enforce per-user rate limits on sensitive endpoints.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase and AI keys:
   ```bash
   cp .env.example .env.local
   ```
3. Apply the SQL migrations in `supabase/migrations/` and `supabase/seed.sql` to your Supabase project, and enable **Anonymous Sign-Ins** in Supabase Auth settings.
4. Run the development server:
   ```bash
   npm run dev
   ```

## Product Decisions & Future Improvements

- **Product Decisions:** Centered 390px mobile-first frame on desktop so the experience feels like a native companion app everywhere; anonymous auth removes day-one friction; 5–10 minute defaults lower the activation barrier.
- **Future Improvements:** Push notifications / daily gentle reminders, voice-guided exercise cues, and streak-freeze tokens for busy weeks.

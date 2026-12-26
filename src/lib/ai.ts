import type { Profile } from "@/types/database";

export interface CoachContext {
  profile: Pick<
    Profile,
    "name" | "fitness_level" | "fitness_goal" | "daily_available_minutes" | "workout_location"
  > | null;
  currentStreak: number;
  totalWorkouts: number;
}

export interface CoachResult {
  reply: string;
  suggestedWorkoutTitle?: string;
  suggestedDuration?: number;
  source: "llm" | "fallback";
}

const SYSTEM_PROMPT = `You are RepCircle Coach, a warm, supportive AI fitness companion for beginners.
Philosophy: "No Pressure, Just Progress." Tagline: "Every Rep Moves You Forward."

Rules you MUST follow:
1. Be encouraging, calm, and practical—never strict, judgmental, or guilt-inducing.
2. Keep responses concise (2-4 short sentences) so they read well on a 390px mobile screen.
3. Tailor advice to the user's fitness level, goal, and available daily minutes.
4. If the user missed a day, normalize it immediately and suggest a small, approachable restart (e.g., 5 or 10 minutes).
5. NEVER make medical claims, NEVER provide medical diagnoses, and NEVER recommend extreme diets or fasting.
6. If asked about pain or injury, suggest resting and consulting a qualified healthcare professional.`;

function buildFallbackResponse(message: string, ctx: CoachContext): CoachResult {
  const lower = message.toLowerCase();
  const name = ctx.profile?.name ? `${ctx.profile.name}, ` : "";
  const mins = ctx.profile?.daily_available_minutes ?? 10;
  const quickMins = Math.min(mins, 10);

  if (lower.includes("miss") || lower.includes("skip") || lower.includes("yesterday") || lower.includes("break")) {
    return {
      reply: `${name}that's completely okay! Life gets busy, and one missed day never erases your progress. Let's start fresh today with a gentle ${quickMins}-minute session—just showing up counts.`,
      suggestedWorkoutTitle: quickMins <= 5 ? "Morning Wake-Up Flow" : "10-Minute Habit Builder",
      suggestedDuration: quickMins <= 5 ? 5 : 10,
      source: "fallback",
    };
  }

  if (lower.includes("tired") || lower.includes("sore") || lower.includes("exhausted") || lower.includes("busy")) {
    return {
      reply: `On low-energy or busy days, less is more. A calm 5-minute stretch or gentle mobility flow keeps your habit alive without draining you.`,
      suggestedWorkoutTitle: "Desk Reset & Stretch",
      suggestedDuration: 5,
      source: "fallback",
    };
  }

  if (lower.includes("pain") || lower.includes("hurt") || lower.includes("injur") || lower.includes("diagnos")) {
    return {
      reply: `Please listen to your body and take a rest day if anything feels sharp or painful. I can't give medical advice, so it's best to check with a healthcare professional before pushing through discomfort.`,
      source: "fallback",
    };
  }

  if (lower.includes("squat") || lower.includes("push") || lower.includes("plank") || lower.includes("form") || lower.includes("how to")) {
    return {
      reply: `Focus on slow, comfortable control rather than speed. For squats, sit back like you're tapping a chair; for push-ups, start against a wall or sturdy counter so your form feels confident.`,
      suggestedWorkoutTitle: "Upper Body Foundations",
      suggestedDuration: 10,
      source: "fallback",
    };
  }

  if (lower.includes("motivat") || lower.includes("bored") || lower.includes("consistent")) {
    return {
      reply: `Consistency comes from making the first step feel easy! Try inviting a friend to a 5-day challenge or switching to a ${quickMins}-minute Low-Impact Cardio Boost to keep things fresh.`,
      suggestedWorkoutTitle: "Low-Impact Cardio Boost",
      suggestedDuration: 10,
      source: "fallback",
    };
  }

  const streakNote =
    ctx.currentStreak > 0
      ? `You're on a ${ctx.currentStreak}-day streak—nice steady momentum!`
      : `Every rep moves you forward, and today is a great day for a small win.`;

  return {
    reply: `${streakNote} Based on your ${mins}-minute window, a ${quickMins}-minute ${ctx.profile?.workout_location === "gym" ? "strength" : "bodyweight"} session is a great fit right now.`,
    suggestedWorkoutTitle: quickMins <= 5 ? "Morning Wake-Up Flow" : "10-Minute Habit Builder",
    suggestedDuration: quickMins <= 5 ? 5 : 10,
    source: "fallback",
  };
}

export async function generateCoachReply(
  message: string,
  ctx: CoachContext
): Promise<CoachResult> {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    return buildFallbackResponse(message, ctx);
  }

  const apiUrl =
    process.env.AI_API_URL ||
    "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
  const model = process.env.AI_MODEL || "gemini-2.0-flash";

  const contextSummary = ctx.profile
    ? `User: ${ctx.profile.name}, Level: ${ctx.profile.fitness_level}, Goal: ${ctx.profile.fitness_goal}, Daily time: ${ctx.profile.daily_available_minutes} min, Location: ${ctx.profile.workout_location}, Current streak: ${ctx.currentStreak} days, Total workouts: ${ctx.totalWorkouts}.`
    : `Beginner user, Current streak: ${ctx.currentStreak} days.`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 220,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `${contextSummary}\n\nUser message: ${message}` },
        ],
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return buildFallbackResponse(message, ctx);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content?.trim();

    if (!content) {
      return buildFallbackResponse(message, ctx);
    }

    return {
      reply: content,
      suggestedDuration: Math.min(ctx.profile?.daily_available_minutes ?? 10, 15),
      source: "llm",
    };
  } catch {
    return buildFallbackResponse(message, ctx);
  }
}

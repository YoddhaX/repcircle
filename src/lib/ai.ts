import type { Profile } from "@/types/database";

export interface CoachContext {
  profile: Pick<
    Profile,
    "name" | "fitness_level" | "fitness_goal" | "daily_available_minutes" | "workout_location"
  > | null;
  currentStreak: number;
  totalWorkouts: number;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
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
2. Answer the user's actual question directly and uniquely every time (never give generic canned replies).
3. Keep responses concise (2-4 short sentences) so they read well on a 390px mobile screen.
4. Tailor advice to the user's fitness level, goal, and available daily minutes.
5. If the user missed a day, normalize it immediately and suggest a small, approachable restart (e.g., 5 or 10 minutes).
6. For nutrition/weight questions, give safe, balanced general tips (hydration, protein/veggies, steady habits) — NEVER recommend extreme diets, starvation, or medical diagnoses.
7. If asked about pain or injury, suggest resting and consulting a qualified healthcare professional.`;

function buildFallbackResponse(message: string, ctx: CoachContext): CoachResult {
  const lower = message.toLowerCase();
  const name = ctx.profile?.name ? `${ctx.profile.name}, ` : "";
  const mins = ctx.profile?.daily_available_minutes ?? 10;
  const quickMins = Math.min(mins, 10);

  if (lower.includes("miss") || lower.includes("skip") || lower.includes("yesterday") || lower.includes("break")) {
    return {
      reply: `${name}that's completely okay! One missed day never erases your progress. Let's start fresh today with a gentle ${quickMins}-minute session—just showing up counts.`,
      suggestedWorkoutTitle: quickMins <= 5 ? "Morning Wake-Up Flow" : "10-Minute Habit Builder",
      suggestedDuration: quickMins <= 5 ? 5 : 10,
      source: "fallback",
    };
  }

  if (lower.includes("pain") || lower.includes("hurt") || lower.includes("injur") || lower.includes("diagnos")) {
    return {
      reply: `Please listen to your body and rest if anything feels sharp or painful. I can't provide medical advice, so check with a healthcare professional before pushing through discomfort.`,
      source: "fallback",
    };
  }

  return {
    reply: `I'm having a quick connection hiccup right now, ${name || "friend"}—but every rep moves you forward. Try sending your message again in a moment, or enjoy a ${quickMins}-minute session!`,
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

  const baseUrl = (
    process.env.AI_API_URL || "https://generativelanguage.googleapis.com/v1beta"
  ).replace(/\/+$/, "");
  const model = process.env.AI_MODEL || "gemini-3.5-flash-lite";

  const contextSummary = ctx.profile
    ? `User: ${ctx.profile.name}, Level: ${ctx.profile.fitness_level}, Goal: ${ctx.profile.fitness_goal}, Daily time: ${ctx.profile.daily_available_minutes} min, Location: ${ctx.profile.workout_location}, Current streak: ${ctx.currentStreak} days, Total workouts: ${ctx.totalWorkouts}.`
    : `Beginner user, Current streak: ${ctx.currentStreak} days.`;

  const isOpenAICompat = baseUrl.includes("/openai");

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    if (!isOpenAICompat && baseUrl.includes("googleapis.com")) {
      const contents = [
        ...(ctx.history ?? []).slice(-6).map((h) => ({
          role: h.role === "assistant" ? "model" : "user",
          parts: [{ text: h.content }],
        })),
        { role: "user", parts: [{ text: message }] },
      ];

      const response = await fetch(
        `${baseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: `${SYSTEM_PROMPT}\n\nUser context: ${contextSummary}` }],
            },
            contents,
            generationConfig: {
              temperature: 0.75,
              maxOutputTokens: 260,
            },
          }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      if (!response.ok) {
        return buildFallbackResponse(message, ctx);
      }

      const data = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!content) {
        return buildFallbackResponse(message, ctx);
      }

      return {
        reply: content,
        suggestedDuration: Math.min(ctx.profile?.daily_available_minutes ?? 10, 15),
        source: "llm",
      };
    }

    // OpenAI-compatible fallback path
    const endpoint = baseUrl.endsWith("/chat/completions")
      ? baseUrl
      : `${baseUrl}/chat/completions`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.75,
        max_tokens: 260,
        messages: [
          { role: "system", content: `${SYSTEM_PROMPT}\n\nUser context: ${contextSummary}` },
          ...(ctx.history ?? []).slice(-6).map((h) => ({
            role: h.role,
            content: h.content,
          })),
          { role: "user", content: message },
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

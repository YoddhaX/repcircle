import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedUser, serverError } from "@/lib/api-auth";
import { generateCoachReply } from "@/lib/ai";
import { checkRateLimit } from "@/lib/rate-limit";
import { getUserProgressSummary } from "@/services/progress.service";
import { getCurrentProfile } from "@/services/users.service";

const coachRequestSchema = z.object({
  message: z.string().trim().min(1, "Please enter a message").max(500),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(1000),
      })
    )
    .max(10)
    .optional(),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const rl = checkRateLimit(`ai:${auth.user.id}`, 12, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Take a breath! Please wait a moment before asking again." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = coachRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid message" }, { status: 400 });
    }

    const [profile, progress] = await Promise.all([
      getCurrentProfile(auth.supabase, auth.user.id),
      getUserProgressSummary(auth.supabase, auth.user.id),
    ]);

    const result = await generateCoachReply(parsed.data.message, {
      profile,
      currentStreak: progress.currentStreak,
      totalWorkouts: progress.totalWorkouts,
      history: parsed.data.history,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    return serverError(err, "AI Coach is resting right now");
  }
}

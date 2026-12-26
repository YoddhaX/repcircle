import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedUser, serverError } from "@/lib/api-auth";
import { completeWorkoutSession } from "@/services/workouts.service";

const completeSchema = z.object({
  workoutId: z.string().uuid("Invalid workout ID"),
  durationMinutes: z.number().int().min(1).max(180),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await request.json();
    const parsed = completeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid completion payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const session = await completeWorkoutSession(
      auth.supabase,
      auth.user.id,
      parsed.data.workoutId,
      parsed.data.durationMinutes
    );

    return NextResponse.json({ session }, { status: 201 });
  } catch (err) {
    return serverError(err, "Failed to record workout completion");
  }
}

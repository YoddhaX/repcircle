import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedUser, serverError } from "@/lib/api-auth";
import { listWorkouts } from "@/services/workouts.service";

const querySchema = z.object({
  category: z
    .enum(["Full Body", "Upper Body", "Lower Body", "Core", "Stretching", "Cardio"])
    .optional(),
  difficulty: z.enum(["Beginner", "Intermediate"]).optional(),
  duration: z.coerce.number().int().optional(),
});

export async function GET(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const { searchParams } = new URL(request.url);
    const parsed = querySchema.safeParse({
      category: searchParams.get("category") || undefined,
      difficulty: searchParams.get("difficulty") || undefined,
      duration: searchParams.get("duration") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid filter parameters" }, { status: 400 });
    }

    const workouts = await listWorkouts(auth.supabase, parsed.data);
    return NextResponse.json({ workouts }, { status: 200 });
  } catch (err) {
    return serverError(err, "Failed to load workouts");
  }
}

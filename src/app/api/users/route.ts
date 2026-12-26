import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedUser, serverError } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { upsertProfile } from "@/services/users.service";

const upsertUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60),
  fitness_level: z.enum(["beginner", "intermediate"]),
  fitness_goal: z.enum(["consistency", "fitness", "strength", "active"]),
  daily_available_minutes: z.number().int().refine((v) => [5, 10, 15, 20, 30].includes(v), {
    message: "Invalid daily minutes option",
  }),
  workout_location: z.enum(["home", "gym"]),
  available_equipment: z.array(z.string().max(40)).max(10).default([]),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const rl = checkRateLimit(`users:${auth.user.id}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await request.json();
    const parsed = upsertUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const profile = await upsertProfile(auth.supabase, auth.user.id, parsed.data);
    return NextResponse.json({ profile }, { status: 200 });
  } catch (err) {
    return serverError(err, "Failed to save profile");
  }
}

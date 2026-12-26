import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedUser, serverError } from "@/lib/api-auth";
import { createChallenge, listChallenges } from "@/services/challenges.service";

const createChallengeSchema = z.object({
  title: z.string().trim().min(2).max(100),
  description: z.string().trim().min(4).max(300),
  target_minutes: z.number().int().min(10).max(5000),
  days: z.number().int().min(1).max(60).default(7),
});

export async function GET() {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const challenges = await listChallenges(auth.supabase, auth.user.id);
    return NextResponse.json({ challenges }, { status: 200 });
  } catch (err) {
    return serverError(err, "Failed to load challenges");
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await request.json();
    const parsed = createChallengeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid challenge details", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const challenge = await createChallenge(auth.supabase, auth.user.id, parsed.data);
    return NextResponse.json({ challenge }, { status: 201 });
  } catch (err) {
    return serverError(err, "Failed to create challenge");
  }
}

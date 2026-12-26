import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedUser, serverError } from "@/lib/api-auth";
import { joinChallenge } from "@/services/challenges.service";

const joinSchema = z
  .object({
    challengeId: z.string().uuid().optional(),
    inviteCode: z.string().trim().min(4).max(20).optional(),
  })
  .refine((d) => Boolean(d.challengeId || d.inviteCode), {
    message: "Provide challengeId or inviteCode",
  });

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await request.json();
    const parsed = joinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid join request" }, { status: 400 });
    }

    const result = await joinChallenge(auth.supabase, auth.user.id, parsed.data);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }

    return NextResponse.json({ joined: true, alreadyJoined: result.alreadyJoined }, { status: 200 });
  } catch (err) {
    return serverError(err, "Failed to join challenge");
  }
}

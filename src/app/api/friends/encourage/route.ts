import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedUser, serverError } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendEncouragement } from "@/services/friends.service";

const encourageSchema = z.object({
  receiverId: z.string().uuid(),
  reaction: z.string().trim().min(1).max(32),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const rl = checkRateLimit(`encourage:${auth.user.id}`, 25, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many reactions" }, { status: 429 });
    }

    const body = await request.json();
    const parsed = encourageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reaction payload" }, { status: 400 });
    }

    const encouragement = await sendEncouragement(
      auth.supabase,
      auth.user.id,
      parsed.data.receiverId,
      parsed.data.reaction
    );

    return NextResponse.json({ encouragement }, { status: 201 });
  } catch (err) {
    return serverError(err, "Failed to send encouragement");
  }
}

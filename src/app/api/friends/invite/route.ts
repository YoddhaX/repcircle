import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedUser, serverError } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { inviteFriendByCode } from "@/services/friends.service";

const inviteSchema = z.object({
  inviteCode: z.string().trim().min(4, "Invite code is required").max(20),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const rl = checkRateLimit(`invite:${auth.user.id}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many invite attempts" }, { status: 429 });
    }

    const body = await request.json();
    const parsed = inviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid invite code" }, { status: 400 });
    }

    const result = await inviteFriendByCode(
      auth.supabase,
      auth.user.id,
      parsed.data.inviteCode
    );

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      { friendship: result.friendship, targetName: result.targetName },
      { status: 201 }
    );
  } catch (err) {
    return serverError(err, "Failed to send friend invite");
  }
}

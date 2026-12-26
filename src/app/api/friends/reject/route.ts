import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedUser, serverError } from "@/lib/api-auth";
import { respondToFriendRequest } from "@/services/friends.service";

const actionSchema = z.object({
  friendshipId: z.string().uuid(),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const body = await request.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid friendship ID" }, { status: 400 });
    }

    const updated = await respondToFriendRequest(
      auth.supabase,
      auth.user.id,
      parsed.data.friendshipId,
      "rejected"
    );

    return NextResponse.json({ friendship: updated }, { status: 200 });
  } catch (err) {
    return serverError(err, "Failed to reject request");
  }
}

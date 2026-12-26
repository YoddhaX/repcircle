import { NextResponse } from "next/server";
import { requireAuthenticatedUser, serverError } from "@/lib/api-auth";
import { getFriendsOverview } from "@/services/friends.service";

export async function GET() {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const overview = await getFriendsOverview(auth.supabase, auth.user.id);
    return NextResponse.json(overview, { status: 200 });
  } catch (err) {
    return serverError(err, "Failed to load friends");
  }
}

import { NextResponse } from "next/server";
import { requireAuthenticatedUser, serverError } from "@/lib/api-auth";
import { getCurrentProfile } from "@/services/users.service";

export async function GET() {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const profile = await getCurrentProfile(auth.supabase, auth.user.id);
    if (!profile) {
      return NextResponse.json({ profile: null }, { status: 404 });
    }

    return NextResponse.json({ profile }, { status: 200 });
  } catch (err) {
    return serverError(err, "Failed to fetch profile");
  }
}

import { NextResponse } from "next/server";
import { requireAuthenticatedUser, serverError } from "@/lib/api-auth";
import { getUserProgressSummary } from "@/services/progress.service";

export async function GET() {
  try {
    const auth = await requireAuthenticatedUser();
    if ("errorResponse" in auth) return auth.errorResponse;

    const progress = await getUserProgressSummary(auth.supabase, auth.user.id);
    return NextResponse.json({ progress }, { status: 200 });
  } catch (err) {
    return serverError(err, "Failed to load progress");
  }
}

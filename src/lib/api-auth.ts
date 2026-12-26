import { NextResponse } from "next/server";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

export async function requireAuthenticatedUser() {
  if (!isSupabaseServerConfigured()) {
    return {
      errorResponse: NextResponse.json(
        { error: "Supabase environment variables are not configured." },
        { status: 503 }
      ),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Active session required." },
        { status: 401 }
      ),
    };
  }

  return { supabase, user };
}

export function serverError(err: unknown, fallback = "Internal server error") {
  const message = err instanceof Error ? err.message : fallback;
  return NextResponse.json({ error: message }, { status: 500 });
}

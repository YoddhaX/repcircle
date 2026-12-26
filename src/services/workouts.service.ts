import type { SupabaseClient } from "@supabase/supabase-js";
import type { Workout, WorkoutCategory, WorkoutDifficulty } from "@/types/database";
import { getTodayISODate } from "@/lib/utils";

export interface WorkoutFilters {
  category?: WorkoutCategory;
  difficulty?: WorkoutDifficulty;
  duration?: number;
}

export async function listWorkouts(
  supabase: SupabaseClient,
  filters: WorkoutFilters = {}
): Promise<Workout[]> {
  let query = supabase
    .from("workouts")
    .select("*, exercises(*)")
    .order("duration", { ascending: true });

  if (filters.category) {
    query = query.eq("category", filters.category);
  }
  if (filters.difficulty) {
    query = query.eq("difficulty", filters.difficulty);
  }
  if (filters.duration) {
    query = query.eq("duration", filters.duration);
  }

  const { data, error } = await query;
  if (error) throw error;

  const workouts = (data ?? []) as Workout[];
  return workouts.map((w) => ({
    ...w,
    exercises: [...(w.exercises ?? [])].sort((a, b) => a.order_index - b.order_index),
  }));
}

export async function getWorkoutById(
  supabase: SupabaseClient,
  id: string
): Promise<Workout | null> {
  const { data, error } = await supabase
    .from("workouts")
    .select("*, exercises(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const workout = data as Workout;
  return {
    ...workout,
    exercises: [...(workout.exercises ?? [])].sort((a, b) => a.order_index - b.order_index),
  };
}

export async function completeWorkoutSession(
  supabase: SupabaseClient,
  userId: string,
  workoutId: string,
  durationMinutes: number
) {
  const nowIso = new Date().toISOString();
  const today = getTodayISODate();

  // 1. Record completed workout session
  const { data: session, error: sessionError } = await supabase
    .from("workout_sessions")
    .insert({
      user_id: userId,
      workout_id: workoutId,
      status: "completed",
      started_at: nowIso,
      completed_at: nowIso,
      duration_minutes: durationMinutes,
    })
    .select("*")
    .single();

  if (sessionError) throw sessionError;

  // 2. Upsert daily progress entry
  const { data: existingEntry, error: fetchError } = await supabase
    .from("progress_entries")
    .select("*")
    .eq("user_id", userId)
    .eq("activity_date", today)
    .maybeSingle();

  if (fetchError) throw fetchError;

  if (existingEntry) {
    const { error: updateError } = await supabase
      .from("progress_entries")
      .update({
        completed_minutes: existingEntry.completed_minutes + durationMinutes,
        completed_workouts: existingEntry.completed_workouts + 1,
      })
      .eq("id", existingEntry.id);
    if (updateError) throw updateError;
  } else {
    const { error: insertError } = await supabase.from("progress_entries").insert({
      user_id: userId,
      activity_date: today,
      completed_minutes: durationMinutes,
      completed_workouts: 1,
    });
    if (insertError) throw insertError;
  }

  // 3. Increment active challenge memberships for this user
  const { data: memberships, error: memberFetchError } = await supabase
    .from("challenge_members")
    .select("id, progress, challenge_id")
    .eq("user_id", userId);

  if (memberFetchError) throw memberFetchError;

  if (memberships && memberships.length > 0) {
    for (const m of memberships) {
      await supabase
        .from("challenge_members")
        .update({ progress: m.progress + durationMinutes })
        .eq("id", m.id);
    }
  }

  return session;
}

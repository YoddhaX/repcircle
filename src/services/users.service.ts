import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  FitnessGoal,
  FitnessLevel,
  Profile,
  WorkoutLocation,
} from "@/types/database";
import { generateInviteCode } from "@/lib/utils";

export interface UpsertProfileInput {
  name: string;
  fitness_level: FitnessLevel;
  fitness_goal: FitnessGoal;
  daily_available_minutes: number;
  workout_location: WorkoutLocation;
  available_equipment: string[];
}

export async function getCurrentProfile(
  supabase: SupabaseClient,
  userId: string
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  return data as Profile | null;
}

export async function upsertProfile(
  supabase: SupabaseClient,
  userId: string,
  input: UpsertProfileInput
): Promise<Profile> {
  const existing = await getCurrentProfile(supabase, userId);

  if (existing) {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        name: input.name.trim(),
        fitness_level: input.fitness_level,
        fitness_goal: input.fitness_goal,
        daily_available_minutes: input.daily_available_minutes,
        workout_location: input.workout_location,
        available_equipment: input.available_equipment,
      })
      .eq("id", userId)
      .select("*")
      .single();

    if (error) throw error;
    return data as Profile;
  }

  const inviteCode = generateInviteCode("REP");
  const { data, error } = await supabase
    .from("profiles")
    .insert({
      id: userId,
      name: input.name.trim(),
      fitness_level: input.fitness_level,
      fitness_goal: input.fitness_goal,
      daily_available_minutes: input.daily_available_minutes,
      workout_location: input.workout_location,
      available_equipment: input.available_equipment,
      invite_code: inviteCode,
    })
    .select("*")
    .single();

  if (error) throw error;
  return data as Profile;
}

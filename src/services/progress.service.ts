import type { SupabaseClient } from "@supabase/supabase-js";
import { calculateStreaks } from "@/lib/utils";

export async function getUserProgressSummary(
  supabase: SupabaseClient,
  userId: string
) {
  const [entriesRes, sessionsRes] = await Promise.all([
    supabase
      .from("progress_entries")
      .select("*")
      .eq("user_id", userId)
      .order("activity_date", { ascending: true }),
    supabase
      .from("workout_sessions")
      .select("id, workout_id, status, started_at, completed_at, duration_minutes, workout:workouts(id, title, category, duration)")
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("completed_at", { ascending: false })
      .limit(20),
  ]);

  if (entriesRes.error) throw entriesRes.error;
  if (sessionsRes.error) throw sessionsRes.error;

  const entries = entriesRes.data ?? [];
  const sessions = sessionsRes.data ?? [];

  const totalWorkouts = entries.reduce(
    (sum, e) => sum + (e.completed_workouts as number),
    0
  );
  const totalMinutes = entries.reduce(
    (sum, e) => sum + (e.completed_minutes as number),
    0
  );

  const activeDates = entries
    .filter((e) => (e.completed_workouts as number) > 0)
    .map((e) => e.activity_date as string);

  const { currentStreak, bestStreak } = calculateStreaks(activeDates);

  // Build last 7 days series for Recharts
  const entryMap = new Map(
    entries.map((e) => [
      e.activity_date as string,
      {
        minutes: e.completed_minutes as number,
        workouts: e.completed_workouts as number,
      },
    ])
  );

  const weeklySeries: Array<{
    date: string;
    label: string;
    minutes: number;
    workouts: number;
  }> = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    const stats = entryMap.get(iso) ?? { minutes: 0, workouts: 0 };
    weeklySeries.push({
      date: iso,
      label,
      minutes: stats.minutes,
      workouts: stats.workouts,
    });
  }

  // Build last 30 days series (grouped into 4 weekly buckets or daily)
  const monthlySeries: Array<{
    date: string;
    label: string;
    minutes: number;
  }> = [];

  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const stats = entryMap.get(iso) ?? { minutes: 0, workouts: 0 };
    monthlySeries.push({
      date: iso,
      label,
      minutes: stats.minutes,
    });
  }

  const weeklyActiveDays = weeklySeries.filter((d) => d.workouts > 0).length;

  return {
    totalWorkouts,
    totalMinutes,
    currentStreak,
    bestStreak,
    weeklyActiveDays,
    weeklySeries,
    monthlySeries,
    recentSessions: sessions.map((s) => ({
      ...s,
      workout: Array.isArray(s.workout) ? s.workout[0] : s.workout,
    })),
  };
}

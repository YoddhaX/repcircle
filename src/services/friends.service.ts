import type { SupabaseClient } from "@supabase/supabase-js";

export interface FriendSummary {
  friendship_id: string;
  friend_id: string;
  name: string;
  fitness_level: string;
  status: "pending" | "accepted" | "rejected";
  direction: "incoming" | "outgoing";
  weekly_minutes: number;
  weekly_workouts: number;
  last_workout_title?: string;
  last_workout_at?: string;
}

export async function getFriendsOverview(
  supabase: SupabaseClient,
  userId: string
) {
  const { data: friendships, error } = await supabase
    .from("friendships")
    .select("*")
    .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
    .neq("status", "rejected")
    .order("created_at", { ascending: false });

  if (error) throw error;

  const list = friendships ?? [];
  const otherIds = Array.from(
    new Set(
      list.map((f) => (f.user_id === userId ? f.friend_id : f.user_id))
    )
  );

  if (otherIds.length === 0) {
    return {
      accepted: [] as FriendSummary[],
      incoming: [] as FriendSummary[],
      outgoing: [] as FriendSummary[],
      encouragements: [],
    };
  }

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 6);
  const weekAgoIso = weekAgo.toISOString().slice(0, 10);

  const [profilesRes, progressRes, sessionsRes, encRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, name, fitness_level")
      .in("id", otherIds),
    supabase
      .from("progress_entries")
      .select("user_id, completed_minutes, completed_workouts")
      .in("user_id", otherIds)
      .gte("activity_date", weekAgoIso),
    supabase
      .from("workout_sessions")
      .select("user_id, completed_at, duration_minutes, workout:workouts(title)")
      .in("user_id", otherIds)
      .eq("status", "completed")
      .order("completed_at", { ascending: false })
      .limit(20),
    supabase
      .from("encouragements")
      .select("id, sender_id, receiver_id, reaction, created_at")
      .eq("receiver_id", userId)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const profileMap = new Map(
    (profilesRes.data ?? []).map((p) => [p.id as string, p])
  );

  const weeklyMap = new Map<string, { minutes: number; workouts: number }>();
  for (const row of progressRes.data ?? []) {
    const uid = row.user_id as string;
    const prev = weeklyMap.get(uid) ?? { minutes: 0, workouts: 0 };
    weeklyMap.set(uid, {
      minutes: prev.minutes + (row.completed_minutes as number),
      workouts: prev.workouts + (row.completed_workouts as number),
    });
  }

  const lastSessionMap = new Map<
    string,
    { title?: string; completed_at?: string }
  >();
  for (const s of sessionsRes.data ?? []) {
    const uid = s.user_id as string;
    if (!lastSessionMap.has(uid)) {
      const workoutObj = Array.isArray(s.workout) ? s.workout[0] : s.workout;
      lastSessionMap.set(uid, {
        title: (workoutObj as { title?: string } | null)?.title,
        completed_at: s.completed_at as string | undefined,
      });
    }
  }

  const accepted: FriendSummary[] = [];
  const incoming: FriendSummary[] = [];
  const outgoing: FriendSummary[] = [];

  for (const f of list) {
    const isOutgoing = f.user_id === userId;
    const otherId = (isOutgoing ? f.friend_id : f.user_id) as string;
    const prof = profileMap.get(otherId);
    const weekly = weeklyMap.get(otherId) ?? { minutes: 0, workouts: 0 };
    const last = lastSessionMap.get(otherId);

    const item: FriendSummary = {
      friendship_id: f.id as string,
      friend_id: otherId,
      name: (prof?.name as string) ?? "RepCircle Friend",
      fitness_level: (prof?.fitness_level as string) ?? "beginner",
      status: f.status as "pending" | "accepted" | "rejected",
      direction: isOutgoing ? "outgoing" : "incoming",
      weekly_minutes: weekly.minutes,
      weekly_workouts: weekly.workouts,
      last_workout_title: last?.title,
      last_workout_at: last?.completed_at,
    };

    if (f.status === "accepted") accepted.push(item);
    else if (f.status === "pending" && !isOutgoing) incoming.push(item);
    else if (f.status === "pending" && isOutgoing) outgoing.push(item);
  }

  return {
    accepted,
    incoming,
    outgoing,
    encouragements: encRes.data ?? [],
  };
}

export async function inviteFriendByCode(
  supabase: SupabaseClient,
  userId: string,
  inviteCode: string
) {
  const { data: matches, error: lookupError } = await supabase.rpc(
    "find_user_by_invite_code",
    { p_code: inviteCode.trim().toUpperCase() }
  );

  if (lookupError) throw lookupError;
  const target = Array.isArray(matches) ? matches[0] : null;
  if (!target) {
    return { ok: false as const, error: "No user found with that invite code." };
  }

  if (target.id === userId) {
    return { ok: false as const, error: "You cannot add yourself as a friend." };
  }

  const { data: existing } = await supabase
    .from("friendships")
    .select("*")
    .or(
      `and(user_id.eq.${userId},friend_id.eq.${target.id}),and(user_id.eq.${target.id},friend_id.eq.${userId})`
    )
    .maybeSingle();

  if (existing) {
    if (existing.status === "accepted") {
      return { ok: false as const, error: "You are already friends!" };
    }
    if (existing.status === "pending") {
      return { ok: false as const, error: "A friend request is already pending." };
    }
    // Re-open rejected request
    const { data: updated, error: updateErr } = await supabase
      .from("friendships")
      .update({ user_id: userId, friend_id: target.id, status: "pending" })
      .eq("id", existing.id)
      .select("*")
      .single();
    if (updateErr) throw updateErr;
    return { ok: true as const, friendship: updated, targetName: target.name };
  }

  const { data: created, error: createError } = await supabase
    .from("friendships")
    .insert({
      user_id: userId,
      friend_id: target.id,
      status: "pending",
    })
    .select("*")
    .single();

  if (createError) throw createError;
  return { ok: true as const, friendship: created, targetName: target.name };
}

export async function respondToFriendRequest(
  supabase: SupabaseClient,
  userId: string,
  friendshipId: string,
  status: "accepted" | "rejected"
) {
  const { data, error } = await supabase
    .from("friendships")
    .update({ status })
    .eq("id", friendshipId)
    .eq("friend_id", userId)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function sendEncouragement(
  supabase: SupabaseClient,
  senderId: string,
  receiverId: string,
  reaction: string
) {
  const { data, error } = await supabase
    .from("encouragements")
    .insert({
      sender_id: senderId,
      receiver_id: receiverId,
      reaction,
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

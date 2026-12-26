import type { SupabaseClient } from "@supabase/supabase-js";
import { addDaysISODate, generateInviteCode, getTodayISODate } from "@/lib/utils";

export interface ChallengeWithMembers {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  target_minutes: number;
  start_date: string;
  end_date: string;
  status: "active" | "completed";
  invite_code: string;
  joined: boolean;
  my_progress: number;
  total_group_minutes: number;
  members: Array<{
    user_id: string;
    name: string;
    progress: number;
  }>;
}

export async function listChallenges(
  supabase: SupabaseClient,
  userId: string
): Promise<ChallengeWithMembers[]> {
  const { data: challenges, error } = await supabase
    .from("challenges")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  if (!challenges || challenges.length === 0) return [];

  const challengeIds = challenges.map((c) => c.id as string);
  const { data: members, error: membersErr } = await supabase
    .from("challenge_members")
    .select("challenge_id, user_id, progress")
    .in("challenge_id", challengeIds)
    .order("progress", { ascending: false });

  if (membersErr) throw membersErr;

  const memberUserIds = Array.from(
    new Set((members ?? []).map((m) => m.user_id as string))
  );
  const { data: profiles } = memberUserIds.length
    ? await supabase
        .from("profiles")
        .select("id, name")
        .in("id", memberUserIds)
    : { data: [] };

  const nameMap = new Map(
    (profiles ?? []).map((p) => [p.id as string, p.name as string])
  );

  return challenges.map((c) => {
    const cMembers = (members ?? [])
      .filter((m) => m.challenge_id === c.id)
      .map((m) => ({
        user_id: m.user_id as string,
        name: nameMap.get(m.user_id as string) ?? "Member",
        progress: m.progress as number,
      }));

    const myMember = cMembers.find((m) => m.user_id === userId);
    const totalGroup = cMembers.reduce((sum, m) => sum + m.progress, 0);

    return {
      id: c.id as string,
      creator_id: c.creator_id as string,
      title: c.title as string,
      description: c.description as string,
      target_minutes: c.target_minutes as number,
      start_date: c.start_date as string,
      end_date: c.end_date as string,
      status: c.status as "active" | "completed",
      invite_code: c.invite_code as string,
      joined: Boolean(myMember),
      my_progress: myMember?.progress ?? 0,
      total_group_minutes: totalGroup,
      members: cMembers,
    };
  });
}

export async function createChallenge(
  supabase: SupabaseClient,
  userId: string,
  input: {
    title: string;
    description: string;
    target_minutes: number;
    days: number;
  }
) {
  const startDate = getTodayISODate();
  const endDate = addDaysISODate(Math.max(1, input.days));
  const inviteCode = generateInviteCode("CHL");

  const { data: challenge, error } = await supabase
    .from("challenges")
    .insert({
      creator_id: userId,
      title: input.title.trim(),
      description: input.description.trim(),
      target_minutes: input.target_minutes,
      start_date: startDate,
      end_date: endDate,
      status: "active",
      invite_code: inviteCode,
    })
    .select("*")
    .single();

  if (error) throw error;

  const { error: memberError } = await supabase
    .from("challenge_members")
    .insert({
      challenge_id: challenge.id,
      user_id: userId,
      progress: 0,
    });

  if (memberError) throw memberError;
  return challenge;
}

export async function joinChallenge(
  supabase: SupabaseClient,
  userId: string,
  params: { challengeId?: string; inviteCode?: string }
) {
  let targetChallengeId = params.challengeId;

  if (!targetChallengeId && params.inviteCode) {
    const { data: found, error: findErr } = await supabase
      .from("challenges")
      .select("id")
      .ilike("invite_code", params.inviteCode.trim())
      .maybeSingle();
    if (findErr) throw findErr;
    if (!found) {
      return { ok: false as const, error: "Challenge code not found." };
    }
    targetChallengeId = found.id as string;
  }

  if (!targetChallengeId) {
    return { ok: false as const, error: "Challenge ID or code is required." };
  }

  const { data: existing } = await supabase
    .from("challenge_members")
    .select("id")
    .eq("challenge_id", targetChallengeId)
    .eq("user_id", userId)
    .maybeSingle();

  if (existing) {
    return { ok: true as const, alreadyJoined: true };
  }

  const { error: joinErr } = await supabase.from("challenge_members").insert({
    challenge_id: targetChallengeId,
    user_id: userId,
    progress: 0,
  });

  if (joinErr) throw joinErr;
  return { ok: true as const, alreadyJoined: false };
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Flame,
  Play,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { useAnonymousAuth } from "@/hooks/useAnonymousAuth";
import { getGreeting, getTodayISODate } from "@/lib/utils";
import type { Workout } from "@/types/database";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DashboardSkeleton } from "@/components/ui/Skeleton";

interface ProgressSummary {
  totalWorkouts: number;
  totalMinutes: number;
  currentStreak: number;
  bestStreak: number;
  weeklyActiveDays: number;
  weeklySeries: Array<{ date: string; minutes: number; workouts: number }>;
}

interface FriendsOverview {
  accepted: Array<{
    friend_id: string;
    name: string;
    weekly_minutes: number;
    last_workout_title?: string;
  }>;
  incoming: Array<{ friendship_id: string }>;
}

interface ChallengeSummary {
  id: string;
  title: string;
  target_minutes: number;
  my_progress: number;
  total_group_minutes: number;
  joined: boolean;
}

export default function DashboardPage() {
  const router = useRouter();
  const { loading, profile } = useAnonymousAuth();

  const [fetching, setFetching] = useState(true);
  const [recommended, setRecommended] = useState<Workout | null>(null);
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [friends, setFriends] = useState<FriendsOverview | null>(null);
  const [challenge, setChallenge] = useState<ChallengeSummary | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!profile) {
      router.replace("/onboarding");
      return;
    }

    let active = true;
    async function loadDashboard() {
      try {
        const [workoutsRes, progressRes, friendsRes, challengesRes] =
          await Promise.all([
            fetch("/api/workouts"),
            fetch("/api/progress"),
            fetch("/api/friends"),
            fetch("/api/challenges"),
          ]);

        if (!active) return;

        if (workoutsRes.ok) {
          const wData = (await workoutsRes.json()) as { workouts: Workout[] };
          const list = wData.workouts ?? [];
          const bestMatch =
            list.find(
              (w) => w.duration <= (profile?.daily_available_minutes ?? 10)
            ) ?? list[0] ?? null;
          setRecommended(bestMatch);
        }

        if (progressRes.ok) {
          const pData = (await progressRes.json()) as {
            progress: ProgressSummary;
          };
          setProgress(pData.progress);
        }

        if (friendsRes.ok) {
          const fData = (await friendsRes.json()) as FriendsOverview;
          setFriends(fData);
        }

        if (challengesRes.ok) {
          const cData = (await challengesRes.json()) as {
            challenges: ChallengeSummary[];
          };
          const joined = cData.challenges.find((c) => c.joined);
          setChallenge(joined ?? cData.challenges[0] ?? null);
        }
      } finally {
        if (active) setFetching(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [loading, profile, router]);

  if (loading || fetching || !profile) {
    return (
      <MobileShell>
        <DashboardSkeleton />
      </MobileShell>
    );
  }

  const todayIso = getTodayISODate();
  const todayStats = progress?.weeklySeries.find((d) => d.date === todayIso);
  const todayMinutes = todayStats?.minutes ?? 0;

  return (
    <MobileShell>
      <div className="space-y-4">
        {/* Greeting Header */}
        <header className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-[#B7FF00]">
              Small steps. Strong habits.
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight mt-0.5">
              {getGreeting()}, {profile.name}
            </h1>
          </div>
          <Link
            href="/ai-coach"
            className="w-10 h-10 rounded-2xl bg-[#151F16] border border-white/[0.1] flex items-center justify-center text-[#B7FF00] hover:border-[#B7FF00]/40 transition-colors"
            aria-label="Open AI Coach"
          >
            <Sparkles className="w-5 h-5" />
          </Link>
        </header>

        {/* Today's Workout Hero Card */}
        <Card glow className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B7FF00] bg-[#B7FF00]/10 px-2.5 py-1 rounded-full">
              Today&apos;s Pick
            </span>
            <span className="text-xs text-[#A4AEA5]">
              {recommended ? `${recommended.duration} min • ${recommended.difficulty}` : "10 min"}
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-[#F4F7F2]">
              {recommended?.title ?? "10-Minute Habit Builder"}
            </h2>
            <p className="text-xs text-[#A4AEA5] leading-relaxed">
              Your {recommended?.duration ?? profile.daily_available_minutes}-minute
              workout is waiting. No pressure—just show up.
            </p>
          </div>

          <div className="flex gap-2.5">
            <Link
              href={recommended ? `/workouts/${recommended.id}` : "/workouts"}
              className="flex-1"
            >
              <Button className="flex items-center justify-center gap-2">
                <Play className="w-4 h-4 fill-current" />
                <span>Start Workout</span>
              </Button>
            </Link>
            <Link href="/workouts">
              <Button variant="secondary" className="w-auto px-4">
                Browse
              </Button>
            </Link>
          </div>
        </Card>

        {/* Streak & Daily Activity */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="space-y-1">
            <div className="flex items-center justify-between text-[#A4AEA5]">
              <span className="text-xs font-medium">Current Streak</span>
              <Flame className="w-4 h-4 text-[#B7FF00]" />
            </div>
            <p className="text-3xl font-extrabold tracking-tight">
              {progress?.currentStreak ?? 0}
              <span className="text-sm font-semibold text-[#A4AEA5] ml-1">
                days
              </span>
            </p>
            <p className="text-[11px] text-[#A4AEA5]">
              {progress?.weeklyActiveDays ?? 0}/7 days this week
            </p>
          </Card>

          <Card className="space-y-1">
            <div className="flex items-center justify-between text-[#A4AEA5]">
              <span className="text-xs font-medium">Today&apos;s Activity</span>
              <span className="w-2 h-2 rounded-full bg-[#B7FF00]" />
            </div>
            <p className="text-3xl font-extrabold tracking-tight">
              {todayMinutes}
              <span className="text-sm font-semibold text-[#A4AEA5] ml-1">
                min
              </span>
            </p>
            <p className="text-[11px] text-[#A4AEA5]">
              Goal: {profile.daily_available_minutes} min/day
            </p>
          </Card>
        </div>

        {/* Friends Circle Snippet */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#B7FF00]" />
              <h3 className="text-sm font-bold">Friends Circle</h3>
            </div>
            <Link href="/friends">
              <Button variant="pill">
                {friends?.incoming.length
                  ? `${friends.incoming.length} Request`
                  : "Invite"}
              </Button>
            </Link>
          </div>

          {friends && friends.accepted.length > 0 ? (
            <div className="space-y-2">
              {friends.accepted.slice(0, 2).map((f) => (
                <div
                  key={f.friend_id}
                  className="flex items-center justify-between rounded-[12px] bg-white/[0.03] px-3 py-2"
                >
                  <div>
                    <p className="text-xs font-bold">{f.name}</p>
                    <p className="text-[11px] text-[#A4AEA5]">
                      {f.last_workout_title
                        ? `Completed ${f.last_workout_title}`
                        : `${f.weekly_minutes} min this week`}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#B7FF00]">
                    {f.weekly_minutes}m
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#A4AEA5]">
              Share your code{" "}
              <span className="text-[#F4F7F2] font-bold">
                {profile.invite_code}
              </span>{" "}
              with a friend so you can cheer each other on.
            </p>
          )}
        </Card>

        {/* Group Challenge Progress */}
        <Link href="/challenges" className="block">
          <Card className="space-y-2.5 hover:border-white/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#B7FF00]" />
                <h3 className="text-sm font-bold">
                  {challenge ? challenge.title : "Group Challenges"}
                </h3>
              </div>
              <ChevronRight className="w-4 h-4 text-[#A4AEA5]" />
            </div>

            {challenge ? (
              <>
                <div className="flex justify-between text-xs text-[#A4AEA5]">
                  <span>Group total: {challenge.total_group_minutes} min</span>
                  <span>Target: {challenge.target_minutes} min</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#B7FF00] rounded-full transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (challenge.total_group_minutes /
                            challenge.target_minutes) *
                            100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </>
            ) : (
              <p className="text-xs text-[#A4AEA5]">
                Start a 5-Day Consistency Challenge with friends.
              </p>
            )}
          </Card>
        </Link>

        {/* AI Coach Suggestion */}
        <Link href="/ai-coach" className="block">
          <Card className="flex items-center justify-between gap-3 hover:border-[#B7FF00]/30">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#B7FF00]">
                AI Companion Tip
              </p>
              <p className="text-xs text-[#A4AEA5] leading-relaxed">
                Missed a day or feeling low energy? Ask Coach for a 5-minute reset.
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-[#A4AEA5] shrink-0" />
          </Card>
        </Link>
      </div>
    </MobileShell>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { Award, Clock, Flame, TrendingUp } from "lucide-react";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

interface ProgressData {
  totalWorkouts: number;
  totalMinutes: number;
  currentStreak: number;
  bestStreak: number;
  weeklySeries: Array<{ date: string; label: string; minutes: number; workouts: number }>;
  monthlySeries: Array<{ date: string; label: string; minutes: number }>;
  recentSessions: Array<{
    id: string;
    completed_at: string;
    duration_minutes: number;
    workout?: { title: string; category: string } | null;
  }>;
}

export default function ProgressPage() {
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/progress", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as { progress: ProgressData };
          setProgress(data.progress);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <MobileShell>
      <div className="space-y-4">
        <header className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#B7FF00]">
            Progress Tracking
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Every rep adds up
          </h1>
        </header>

        {loading ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-24 rounded-[18px]" />
              <Skeleton className="h-24 rounded-[18px]" />
              <Skeleton className="h-24 rounded-[18px]" />
              <Skeleton className="h-24 rounded-[18px]" />
            </div>
            <Skeleton className="h-48 w-full rounded-[18px]" />
          </div>
        ) : (
          <>
            {/* 4 Key Stats */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="space-y-1">
                <div className="flex items-center justify-between text-[#A4AEA5]">
                  <span className="text-xs">Total Workouts</span>
                  <TrendingUp className="w-4 h-4 text-[#B7FF00]" />
                </div>
                <p className="text-3xl font-extrabold">
                  {progress?.totalWorkouts ?? 0}
                </p>
              </Card>

              <Card className="space-y-1">
                <div className="flex items-center justify-between text-[#A4AEA5]">
                  <span className="text-xs">Active Minutes</span>
                  <Clock className="w-4 h-4 text-[#B7FF00]" />
                </div>
                <p className="text-3xl font-extrabold">
                  {progress?.totalMinutes ?? 0}
                </p>
              </Card>

              <Card className="space-y-1">
                <div className="flex items-center justify-between text-[#A4AEA5]">
                  <span className="text-xs">Current Streak</span>
                  <Flame className="w-4 h-4 text-[#B7FF00]" />
                </div>
                <p className="text-3xl font-extrabold">
                  {progress?.currentStreak ?? 0}
                  <span className="text-xs text-[#A4AEA5] ml-1">days</span>
                </p>
              </Card>

              <Card className="space-y-1">
                <div className="flex items-center justify-between text-[#A4AEA5]">
                  <span className="text-xs">Best Streak</span>
                  <Award className="w-4 h-4 text-[#B7FF00]" />
                </div>
                <p className="text-3xl font-extrabold">
                  {progress?.bestStreak ?? 0}
                  <span className="text-xs text-[#A4AEA5] ml-1">days</span>
                </p>
              </Card>
            </div>

            {/* Weekly Activity Chart */}
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold">Weekly Activity (min)</h2>
                <span className="text-[11px] text-[#A4AEA5]">Last 7 days</span>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={progress?.weeklySeries ?? []}>
                    <XAxis
                      dataKey="label"
                      stroke="#A4AEA5"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0E1410",
                        borderColor: "rgba(255,255,255,0.12)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "#F4F7F2",
                      }}
                    />
                    <Bar
                      dataKey="minutes"
                      fill="#B7FF00"
                      radius={[8, 8, 4, 4]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Monthly Progress Chart */}
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold">30-Day Momentum</h2>
                <span className="text-[11px] text-[#A4AEA5]">Minutes/day</span>
              </div>
              <div className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={progress?.monthlySeries ?? []}>
                    <defs>
                      <linearGradient id="limeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#B7FF00" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#B7FF00" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="label"
                      stroke="#A4AEA5"
                      fontSize={10}
                      interval={6}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0E1410",
                        borderColor: "rgba(255,255,255,0.12)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "#F4F7F2",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="minutes"
                      stroke="#B7FF00"
                      strokeWidth={2}
                      fill="url(#limeGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Workout History */}
            <div className="space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#A4AEA5]">
                Workout History
              </h2>
              {!progress || progress.recentSessions.length === 0 ? (
                <EmptyState
                  icon={<TrendingUp className="w-6 h-6" />}
                  title="Your history starts today"
                  description="Complete your first 5 or 10-minute workout to see your progress graph light up."
                />
              ) : (
                progress.recentSessions.map((s) => (
                  <Card
                    key={s.id}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="text-sm font-bold">
                        {s.workout?.title ?? "Completed Workout"}
                      </p>
                      <p className="text-[11px] text-[#A4AEA5]">
                        {s.workout?.category ?? "Fitness"} •{" "}
                        {new Date(s.completed_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-[#B7FF00]">
                      +{s.duration_minutes} min
                    </span>
                  </Card>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </MobileShell>
  );
}

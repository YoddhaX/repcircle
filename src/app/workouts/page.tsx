"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Clock, Dumbbell, Play } from "lucide-react";
import {
  WORKOUT_CATEGORIES,
  WORKOUT_DIFFICULTIES,
  WORKOUT_DURATIONS,
} from "@/constants/fitness";
import type {
  Workout,
  WorkoutCategory,
  WorkoutDifficulty,
  WorkoutDuration,
} from "@/types/database";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";

export default function WorkoutsPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<WorkoutCategory | "All">("All");
  const [difficulty, setDifficulty] = useState<WorkoutDifficulty | "All">("All");
  const [duration, setDuration] = useState<WorkoutDuration | "All">("All");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/workouts");
        if (res.ok && active) {
          const data = (await res.json()) as { workouts: Workout[] };
          setWorkouts(data.workouts ?? []);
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

  const filtered = useMemo(() => {
    return workouts.filter((w) => {
      if (category !== "All" && w.category !== category) return false;
      if (difficulty !== "All" && w.difficulty !== difficulty) return false;
      if (duration !== "All" && w.duration !== duration) return false;
      return true;
    });
  }, [workouts, category, difficulty, duration]);

  return (
    <MobileShell>
      <div className="space-y-4">
        <header className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#B7FF00]">
            Workout Planner
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Pick your pace today
          </h1>
        </header>

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
          {(["All", ...WORKOUT_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "shrink-0 px-3.5 py-2 rounded-full text-xs font-bold border transition-all",
                category === cat
                  ? "bg-[#B7FF00] text-[#101800] border-[#B7FF00]"
                  : "bg-[#0E1410] text-[#A4AEA5] border-white/[0.09]"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Difficulty & Duration Filter */}
        <div className="flex flex-wrap gap-2">
          {(["All", ...WORKOUT_DIFFICULTIES] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficulty(diff)}
              className={cn(
                "px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all",
                difficulty === diff
                  ? "bg-white/15 text-[#F4F7F2] border-white/30"
                  : "bg-transparent text-[#A4AEA5] border-white/[0.08]"
              )}
            >
              {diff === "All" ? "Any Level" : diff}
            </button>
          ))}

          {(["All", ...WORKOUT_DURATIONS] as const).map((dur) => (
            <button
              key={String(dur)}
              type="button"
              onClick={() => setDuration(dur)}
              className={cn(
                "px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all",
                duration === dur
                  ? "bg-[#B7FF00]/15 text-[#B7FF00] border-[#B7FF00]/40"
                  : "bg-transparent text-[#A4AEA5] border-white/[0.08]"
              )}
            >
              {dur === "All" ? "Any Time" : `${dur}m`}
            </button>
          ))}
        </div>

        {/* Workout List */}
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full rounded-[18px]" />
            <Skeleton className="h-28 w-full rounded-[18px]" />
            <Skeleton className="h-28 w-full rounded-[18px]" />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Dumbbell className="w-6 h-6" />}
            title="No workouts match those filters"
            description="Try resetting your duration or category filter to see beginner-friendly sessions."
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((w) => (
              <Link key={w.id} href={`/workouts/${w.id}`} className="block">
                <Card className="space-y-2.5 hover:border-[#B7FF00]/40">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#B7FF00] bg-[#B7FF00]/10 px-2.5 py-0.5 rounded-full">
                      {w.category}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-[#A4AEA5]">
                      <Clock className="w-3.5 h-3.5" />
                      {w.duration} min • {w.difficulty}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <h2 className="text-base font-bold text-[#F4F7F2]">
                        {w.title}
                      </h2>
                      <p className="text-xs text-[#A4AEA5] line-clamp-2">
                        {w.description}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-[#B7FF00] text-[#101800] flex items-center justify-center shrink-0">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </MobileShell>
  );
}

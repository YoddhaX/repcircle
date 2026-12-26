"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Pause,
  Play,
  SkipForward,
} from "lucide-react";
import type { Workout } from "@/types/database";
import { formatSeconds } from "@/lib/utils";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export default function WorkoutDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const workoutId = params.id;

  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);

  const [started, setStarted] = useState(false);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [isResting, setIsResting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/workouts/${workoutId}`);
        if (res.ok && active) {
          const data = (await res.json()) as { workout: Workout };
          setWorkout(data.workout);
          if (data.workout.exercises?.length) {
            setSecondsLeft(data.workout.exercises[0].duration);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [workoutId]);

  const exercises = workout?.exercises ?? [];
  const currentExercise = exercises[exerciseIndex];

  useEffect(() => {
    if (!started || isPaused || completed || !currentExercise) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Transition when timer hits 0
        if (!isResting && currentExercise.rest_time > 0) {
          setIsResting(true);
          return currentExercise.rest_time;
        }

        // Move to next exercise
        if (exerciseIndex < exercises.length - 1) {
          const next = exercises[exerciseIndex + 1];
          setExerciseIndex((i) => i + 1);
          setIsResting(false);
          return next.duration;
        }

        // End of workout
        setIsPaused(true);
        return 0;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [started, isPaused, completed, currentExercise, isResting, exerciseIndex, exercises]);

  function handleStart() {
    if (!exercises.length) return;
    setStarted(true);
    setIsPaused(false);
    setIsResting(false);
    setExerciseIndex(0);
    setSecondsLeft(exercises[0].duration);
  }

  function handleNextExercise() {
    if (exerciseIndex < exercises.length - 1) {
      const next = exercises[exerciseIndex + 1];
      setExerciseIndex(exerciseIndex + 1);
      setIsResting(false);
      setSecondsLeft(next.duration);
    } else {
      handleCompleteWorkout();
    }
  }

  async function handleCompleteWorkout() {
    if (!workout || saving) return;
    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/workouts/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workoutId: workout.id,
          durationMinutes: workout.duration,
        }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Could not save workout");
      }

      setCompleted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete workout");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <MobileShell>
        <div className="space-y-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-44 w-full rounded-[18px]" />
          <Skeleton className="h-24 w-full rounded-[18px]" />
        </div>
      </MobileShell>
    );
  }

  if (!workout) {
    return (
      <MobileShell>
        <Card className="space-y-3 text-center py-8">
          <p className="text-sm font-bold">Workout not found</p>
          <Link href="/workouts">
            <Button variant="secondary">Back to Workouts</Button>
          </Link>
        </Card>
      </MobileShell>
    );
  }

  return (
    <MobileShell>
      <div className="space-y-4">
        <Link
          href="/workouts"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A4AEA5] hover:text-[#F4F7F2]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Workouts</span>
        </Link>

        {completed ? (
          <Card glow className="text-center py-8 px-5 space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#B7FF00] text-[#101800] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl font-extrabold">Every Rep Counted!</h1>
              <p className="text-xs text-[#A4AEA5]">
                You completed <strong className="text-[#F4F7F2]">{workout.title}</strong> (
                {workout.duration} min). Your streak and challenge progress have been updated.
              </p>
            </div>
            <div className="space-y-2 pt-2">
              <Button onClick={() => router.push("/dashboard")}>
                Back to Dashboard
              </Button>
              <Button variant="secondary" onClick={() => router.push("/progress")}>
                View Progress
              </Button>
            </div>
          </Card>
        ) : started && currentExercise ? (
          <div className="space-y-4">
            <Card glow className="space-y-4 text-center py-6">
              <div className="flex items-center justify-between text-xs text-[#A4AEA5]">
                <span>
                  Exercise {exerciseIndex + 1} of {exercises.length}
                </span>
                <span className="font-bold text-[#B7FF00]">
                  {isResting ? "Rest & Breathe" : currentExercise.repetitions}
                </span>
              </div>

              <div className="space-y-1">
                <h1 className="text-xl font-extrabold">
                  {isResting ? "Short Rest" : currentExercise.title}
                </h1>
                <p className="text-5xl font-extrabold tracking-tight text-[#B7FF00] py-3 tabular-nums">
                  {formatSeconds(secondsLeft)}
                </p>
                <p className="text-xs text-[#A4AEA5] leading-relaxed px-2">
                  {isResting
                    ? "Shake it out and take a slow breath before the next movement."
                    : currentExercise.instructions}
                </p>
              </div>

              <div className="flex gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsPaused((p) => !p)}
                  className="flex items-center justify-center gap-2"
                >
                  {isPaused ? (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Resume</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause</span>
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  onClick={handleNextExercise}
                  className="flex items-center justify-center gap-2"
                >
                  <span>
                    {exerciseIndex < exercises.length - 1
                      ? "Next"
                      : "Finish"}
                  </span>
                  <SkipForward className="w-4 h-4" />
                </Button>
              </div>
            </Card>

            <Button
              type="button"
              variant="secondary"
              disabled={saving}
              onClick={handleCompleteWorkout}
            >
              {saving ? "Saving session..." : "Complete Workout Early"}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Card glow className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#B7FF00] bg-[#B7FF00]/10 px-2.5 py-0.5 rounded-full">
                  {workout.category}
                </span>
                <span className="text-[#A4AEA5]">
                  {workout.duration} min • {workout.difficulty}
                </span>
              </div>
              <h1 className="text-2xl font-extrabold">{workout.title}</h1>
              <p className="text-xs text-[#A4AEA5] leading-relaxed">
                {workout.description}
              </p>
              <Button onClick={handleStart} className="flex items-center justify-center gap-2">
                <Play className="w-4 h-4 fill-current" />
                <span>Start Workout</span>
              </Button>
            </Card>

            <div className="space-y-2.5">
              <h2 className="text-sm font-bold text-[#F4F7F2]">
                Exercises ({exercises.length})
              </h2>
              {exercises.map((ex, idx) => (
                <Card key={ex.id} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#B7FF00]">
                      {idx + 1}. {ex.title}
                    </span>
                    <span className="text-[11px] text-[#A4AEA5]">
                      {ex.repetitions} • Rest {ex.rest_time}s
                    </span>
                  </div>
                  <p className="text-xs text-[#A4AEA5] leading-relaxed">
                    {ex.instructions}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        )}

        {error && (
          <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/25 rounded-[12px] px-3 py-2">
            {error}
          </p>
        )}
      </div>
    </MobileShell>
  );
}

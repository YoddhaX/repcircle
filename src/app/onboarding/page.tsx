"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { useAnonymousAuth } from "@/hooks/useAnonymousAuth";
import {
  DAILY_TIME_OPTIONS,
  EQUIPMENT_OPTIONS,
  FITNESS_GOALS,
  FITNESS_LEVELS,
  WORKOUT_LOCATIONS,
} from "@/constants/fitness";
import type { FitnessGoal, FitnessLevel, WorkoutLocation } from "@/types/database";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export default function OnboardingPage() {
  const router = useRouter();
  const { loading, authenticated, profile, refreshProfile } = useAnonymousAuth();

  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [fitnessLevel, setFitnessLevel] = useState<FitnessLevel>("beginner");
  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal>("consistency");
  const [dailyMinutes, setDailyMinutes] = useState<number>(10);
  const [location, setLocation] = useState<WorkoutLocation>("home");
  const [equipment, setEquipment] = useState<string[]>(["No Equipment"]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && profile) {
      router.replace("/dashboard");
    }
  }, [loading, profile, router]);

  function toggleEquipment(item: string) {
    setEquipment((prev) => {
      if (item === "No Equipment") return ["No Equipment"];
      const filtered = prev.filter((x) => x !== "No Equipment");
      return filtered.includes(item)
        ? filtered.filter((x) => x !== item)
        : [...filtered, item];
    });
  }

  async function handleComplete() {
    if (!name.trim()) {
      setError("Please enter your first name or nickname.");
      setStep(1);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          fitness_level: fitnessLevel,
          fitness_goal: fitnessGoal,
          daily_available_minutes: dailyMinutes,
          workout_location: location,
          available_equipment: equipment.length ? equipment : ["No Equipment"],
        }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Could not save your profile");
      }

      await refreshProfile();
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MobileShell hideNav>
      <div className="flex-1 flex flex-col justify-between min-h-[calc(100vh-48px)] space-y-6">
        <div className="space-y-5">
          {/* Header & Progress */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#B7FF00] text-[#101800] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-base tracking-tight">
                RepCircle
              </span>
            </div>
            <span className="text-xs font-semibold text-[#A4AEA5]">
              Step {step} of 3
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  s <= step ? "bg-[#B7FF00]" : "bg-white/10"
                )}
              />
            ))}
          </div>

          {step === 1 && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B7FF00]">
                  No Pressure, Just Progress
                </p>
                <h1 className="text-2xl font-extrabold leading-tight">
                  Let&apos;s build a routine that fits your real life.
                </h1>
                <p className="text-sm text-[#A4AEA5]">
                  No account sign-up needed. Just tell us how to tailor your start.
                </p>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="name"
                  className="block text-xs font-semibold text-[#A4AEA5]"
                >
                  What should we call you?
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex"
                  maxLength={40}
                  className="w-full rounded-[14px] bg-[#0E1410] border border-white/[0.12] px-4 py-3.5 text-sm text-[#F4F7F2] placeholder:text-[#A4AEA5]/50 focus:outline-none focus:border-[#B7FF00]"
                />
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#A4AEA5]">
                  Where are you starting today?
                </p>
                {FITNESS_LEVELS.map((lvl) => {
                  const selected = fitnessLevel === lvl.value;
                  return (
                    <button
                      key={lvl.value}
                      type="button"
                      onClick={() => setFitnessLevel(lvl.value)}
                      className={cn(
                        "w-full text-left rounded-[16px] p-4 border transition-all",
                        selected
                          ? "bg-[#151F16] border-[#B7FF00] rep-lime-glow"
                          : "bg-[#0E1410] border-white/[0.09] hover:border-white/20"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#F4F7F2]">
                          {lvl.label}
                        </span>
                        {selected && (
                          <span className="w-5 h-5 rounded-full bg-[#B7FF00] text-[#101800] flex items-center justify-center">
                            <Check className="w-3 h-3" strokeWidth={3} />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#A4AEA5] mt-1">
                        {lvl.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h1 className="text-2xl font-extrabold leading-tight">
                  What matters most right now?
                </h1>
                <p className="text-sm text-[#A4AEA5]">
                  Small, repeatable wins beat intense plans you quit.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {FITNESS_GOALS.map((g) => {
                  const selected = fitnessGoal === g.value;
                  return (
                    <button
                      key={g.value}
                      type="button"
                      onClick={() => setFitnessGoal(g.value)}
                      className={cn(
                        "text-left rounded-[16px] p-3.5 border transition-all flex flex-col justify-between min-h-[96px]",
                        selected
                          ? "bg-[#151F16] border-[#B7FF00]"
                          : "bg-[#0E1410] border-white/[0.09]"
                      )}
                    >
                      <span className="font-bold text-sm text-[#F4F7F2]">
                        {g.label}
                      </span>
                      <span className="text-[11px] text-[#A4AEA5] leading-snug">
                        {g.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#A4AEA5]">
                  How many minutes can you spare on a busy day?
                </p>
                <div className="flex flex-wrap gap-2">
                  {DAILY_TIME_OPTIONS.map((mins) => {
                    const selected = dailyMinutes === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDailyMinutes(mins)}
                        className={cn(
                          "px-4 py-2.5 rounded-full text-xs font-bold border transition-all",
                          selected
                            ? "bg-[#B7FF00] text-[#101800] border-[#B7FF00]"
                            : "bg-[#0E1410] text-[#F4F7F2] border-white/[0.1]"
                        )}
                      >
                        {mins} min
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h1 className="text-2xl font-extrabold leading-tight">
                  Where will you move?
                </h1>
                <p className="text-sm text-[#A4AEA5]">
                  We&apos;ll match workouts to your space and gear.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {WORKOUT_LOCATIONS.map((loc) => {
                  const selected = location === loc.value;
                  return (
                    <button
                      key={loc.value}
                      type="button"
                      onClick={() => setLocation(loc.value)}
                      className={cn(
                        "text-left rounded-[16px] p-4 border transition-all",
                        selected
                          ? "bg-[#151F16] border-[#B7FF00]"
                          : "bg-[#0E1410] border-white/[0.09]"
                      )}
                    >
                      <p className="font-bold text-sm">{loc.label}</p>
                      <p className="text-[11px] text-[#A4AEA5] mt-1">
                        {loc.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#A4AEA5]">
                  Equipment you have handy
                </p>
                <div className="flex flex-wrap gap-2">
                  {EQUIPMENT_OPTIONS.map((item) => {
                    const selected = equipment.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleEquipment(item)}
                        className={cn(
                          "px-3.5 py-2 rounded-full text-xs font-semibold border transition-all",
                          selected
                            ? "bg-[#B7FF00]/15 text-[#B7FF00] border-[#B7FF00]/50"
                            : "bg-[#0E1410] text-[#A4AEA5] border-white/[0.09]"
                        )}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Card className="space-y-1">
                <p className="text-xs font-bold text-[#B7FF00]">Ready when you are</p>
                <p className="text-xs text-[#A4AEA5]">
                  We&apos;ll create your private guest profile and a unique invite code
                  so friends can cheer you on.
                </p>
              </Card>
            </div>
          )}

          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/25 rounded-[12px] px-3 py-2">
              {error}
            </p>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center gap-3 pt-4">
          {step > 1 && (
            <Button
              type="button"
              variant="secondary"
              className="w-auto px-4"
              onClick={() => setStep((s) => s - 1)}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          )}

          {step < 3 ? (
            <Button
              type="button"
              onClick={() => {
                if (step === 1 && !name.trim()) {
                  setError("Please enter your name to continue.");
                  return;
                }
                setError(null);
                setStep((s) => s + 1);
              }}
              className="flex items-center justify-center gap-2"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              type="button"
              disabled={submitting || !authenticated}
              onClick={handleComplete}
            >
              {submitting ? "Setting up your space..." : "Start My Journey"}
            </Button>
          )}
        </div>
      </div>
    </MobileShell>
  );
}

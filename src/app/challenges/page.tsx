"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Plus, Trophy } from "lucide-react";
import { CHALLENGE_PRESETS } from "@/constants/fitness";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";

interface ChallengeItem {
  id: string;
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

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetMinutes, setTargetMinutes] = useState(50);
  const [days, setDays] = useState(5);
  const [joinCode, setJoinCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadChallenges = useCallback(async () => {
    try {
      const res = await fetch("/api/challenges", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { challenges: ChallengeItem[] };
        setChallenges(data.challenges ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChallenges();
  }, [loadChallenges]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          target_minutes: Number(targetMinutes),
          days: Number(days),
        }),
      });
      if (res.ok) {
        setShowCreate(false);
        setTitle("");
        setDescription("");
        await loadChallenges();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleJoin(payload: { challengeId?: string; inviteCode?: string }) {
    setFeedback(null);
    const res = await fetch("/api/challenges/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setFeedback(json.error || "Could not join challenge");
      return;
    }
    setJoinCode("");
    await loadChallenges();
  }

  return (
    <MobileShell>
      <div className="space-y-4">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#B7FF00]">
              Group Challenges
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Move as a team
            </h1>
          </div>
          <Button
            variant="pill"
            onClick={() => setShowCreate((v) => !v)}
            className="flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </Button>
        </header>

        {/* Join by Code */}
        <Card className="flex gap-2 p-3">
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="Challenge code (e.g. CHL-123456)"
            className="flex-1 rounded-[12px] bg-[#050706] border border-white/[0.12] px-3 py-2 text-xs text-[#F4F7F2] placeholder:text-[#A4AEA5]/50 focus:outline-none focus:border-[#B7FF00]"
          />
          <Button
            variant="pill"
            onClick={() => joinCode.trim() && handleJoin({ inviteCode: joinCode.trim() })}
            className="rounded-[12px] px-4"
          >
            Join
          </Button>
        </Card>

        {feedback && <p className="text-xs text-red-400">{feedback}</p>}

        {/* Create Challenge Drawer */}
        {showCreate && (
          <Card glow className="space-y-3">
            <h2 className="text-sm font-bold">Start a Friendly Challenge</h2>

            <div className="flex flex-wrap gap-1.5">
              {CHALLENGE_PRESETS.map((preset) => (
                <button
                  key={preset.title}
                  type="button"
                  onClick={() => {
                    setTitle(preset.title);
                    setDescription(preset.description);
                    setTargetMinutes(preset.target_minutes);
                    setDays(preset.days);
                  }}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-[#B7FF00]/15 hover:text-[#B7FF00] transition-colors"
                >
                  {preset.title}
                </button>
              ))}
            </div>

            <form onSubmit={handleCreate} className="space-y-2.5">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Challenge title"
                className="w-full rounded-[12px] bg-[#050706] border border-white/[0.12] px-3 py-2.5 text-xs text-[#F4F7F2] focus:outline-none focus:border-[#B7FF00]"
              />
              <textarea
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Encouraging description..."
                className="w-full rounded-[12px] bg-[#050706] border border-white/[0.12] px-3 py-2 text-xs text-[#F4F7F2] focus:outline-none focus:border-[#B7FF00]"
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#A4AEA5]">Target Minutes</label>
                  <input
                    type="number"
                    min={10}
                    max={2000}
                    value={targetMinutes}
                    onChange={(e) => setTargetMinutes(Number(e.target.value))}
                    className="w-full rounded-[12px] bg-[#050706] border border-white/[0.12] px-3 py-2 text-xs text-[#F4F7F2]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#A4AEA5]">Days</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="w-full rounded-[12px] bg-[#050706] border border-white/[0.12] px-3 py-2 text-xs text-[#F4F7F2]"
                  />
                </div>
              </div>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Creating..." : "Create Challenge"}
              </Button>
            </form>
          </Card>
        )}

        {/* Challenges List */}
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-36 w-full rounded-[18px]" />
            <Skeleton className="h-36 w-full rounded-[18px]" />
          </div>
        ) : challenges.length === 0 ? (
          <EmptyState
            icon={<Trophy className="w-6 h-6" />}
            title="No active challenges yet"
            description="Create a 5-Day Consistency Challenge and share the code with your circle."
            action={
              <Button onClick={() => setShowCreate(true)}>Create Challenge</Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {challenges.map((ch) => {
              const pct = Math.min(
                100,
                Math.round((ch.total_group_minutes / ch.target_minutes) * 100)
              );
              const isDone = pct >= 100 || ch.status === "completed";

              return (
                <Card key={ch.id} glow={ch.joined} className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">
                        {isDone ? "Completed 🎉" : `Code: ${ch.invite_code}`}
                      </span>
                      <h2 className="text-base font-extrabold mt-0.5">{ch.title}</h2>
                    </div>
                    {ch.joined ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B7FF00] bg-[#B7FF00]/10 px-2.5 py-1 rounded-full">
                        <Check className="w-3 h-3" /> Joined
                      </span>
                    ) : (
                      <Button
                        variant="pill"
                        onClick={() => handleJoin({ challengeId: ch.id })}
                      >
                        Join
                      </Button>
                    )}
                  </div>

                  <p className="text-xs text-[#A4AEA5]">{ch.description}</p>

                  {/* Group Progress */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#A4AEA5]">
                        Group: <strong className="text-[#F4F7F2]">{ch.total_group_minutes}m</strong>
                      </span>
                      <span className="text-[#B7FF00] font-bold">
                        {pct}% of {ch.target_minutes}m
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-[#B7FF00] rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Mini Leaderboard */}
                  {ch.members.length > 0 && (
                    <div className="pt-2 border-t border-white/[0.06] space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#A4AEA5]">
                        Leaderboard
                      </p>
                      {ch.members.slice(0, 4).map((m, idx) => (
                        <div
                          key={m.user_id}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-[#F4F7F2]">
                            {idx + 1}. {m.name}
                          </span>
                          <span className="font-bold text-[#B7FF00]">
                            {m.progress} min
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </MobileShell>
  );
}

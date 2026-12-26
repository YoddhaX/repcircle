"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Heart, UserPlus, Users, X } from "lucide-react";
import { useAnonymousAuth } from "@/hooks/useAnonymousAuth";
import { MOTIVATIONAL_REACTIONS } from "@/constants/fitness";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";

interface FriendItem {
  friendship_id: string;
  friend_id: string;
  name: string;
  fitness_level: string;
  weekly_minutes: number;
  weekly_workouts: number;
  last_workout_title?: string;
}

interface FriendsResponse {
  accepted: FriendItem[];
  incoming: FriendItem[];
  outgoing: FriendItem[];
  encouragements: Array<{
    id: string;
    sender_id: string;
    reaction: string;
    created_at: string;
  }>;
}

export default function FriendsPage() {
  const { profile } = useAnonymousAuth();
  const [data, setData] = useState<FriendsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [inviteInput, setInviteInput] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);

  const loadFriends = useCallback(async () => {
    try {
      const res = await fetch("/api/friends", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as FriendsResponse;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

  function copyCode() {
    if (!profile?.invite_code) return;
    navigator.clipboard?.writeText(profile.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteInput.trim()) return;
    setSending(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/friends/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteCode: inviteInput.trim() }),
      });
      const json = (await res.json()) as { error?: string; targetName?: string };
      if (!res.ok) {
        throw new Error(json.error || "Could not send invite");
      }
      setStatusMsg(`Friend request sent to ${json.targetName ?? "your friend"}!`);
      setInviteInput("");
      await loadFriends();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Invite failed");
    } finally {
      setSending(false);
    }
  }

  async function handleRespond(friendshipId: string, action: "accept" | "reject") {
    await fetch(`/api/friends/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ friendshipId }),
    });
    await loadFriends();
  }

  async function handleEncourage(receiverId: string, reaction: string) {
    const res = await fetch("/api/friends/encourage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId, reaction }),
    });
    if (res.ok) {
      setStatusMsg(`Sent "${reaction}"!`);
      setTimeout(() => setStatusMsg(null), 2500);
    }
  }

  return (
    <MobileShell>
      <div className="space-y-4">
        <header className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#B7FF00]">
            Friends Circle
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Better together
          </h1>
        </header>

        {/* My Invite Code Card */}
        <Card glow className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-[#A4AEA5] font-medium">
              Your Invite Code
            </p>
            <p className="text-lg font-extrabold tracking-wider text-[#B7FF00]">
              {profile?.invite_code ?? "REP-••••••"}
            </p>
          </div>
          <Button variant="pill" onClick={copyCode} className="flex items-center gap-1.5">
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </Button>
        </Card>

        {/* Add Friend Form */}
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#B7FF00]" />
            <h2 className="text-sm font-bold">Add a Friend</h2>
          </div>
          <form onSubmit={handleInvite} className="flex gap-2">
            <input
              type="text"
              value={inviteInput}
              onChange={(e) => setInviteInput(e.target.value.toUpperCase())}
              placeholder="Enter code (e.g. REP-A1B2C3)"
              className="flex-1 rounded-[12px] bg-[#050706] border border-white/[0.12] px-3 py-2.5 text-xs text-[#F4F7F2] placeholder:text-[#A4AEA5]/50 focus:outline-none focus:border-[#B7FF00]"
            />
            <Button
              type="submit"
              variant="pill"
              disabled={sending}
              className="px-4 py-2.5 rounded-[12px]"
            >
              {sending ? "..." : "Add"}
            </Button>
          </form>
          {statusMsg && <p className="text-xs text-[#B7FF00]">{statusMsg}</p>}
          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
        </Card>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full rounded-[18px]" />
            <Skeleton className="h-24 w-full rounded-[18px]" />
          </div>
        ) : (
          <>
            {/* Incoming Requests */}
            {data && data.incoming.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#A4AEA5]">
                  Friend Requests ({data.incoming.length})
                </h2>
                {data.incoming.map((req) => (
                  <Card
                    key={req.friendship_id}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-bold">{req.name}</p>
                      <p className="text-[11px] text-[#A4AEA5] capitalize">
                        {req.fitness_level}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleRespond(req.friendship_id, "accept")}
                        className="w-8 h-8 rounded-full bg-[#B7FF00] text-[#101800] flex items-center justify-center"
                        aria-label="Accept friend request"
                      >
                        <Check className="w-4 h-4" strokeWidth={2.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRespond(req.friendship_id, "reject")}
                        className="w-8 h-8 rounded-full bg-white/10 text-[#F4F7F2] flex items-center justify-center"
                        aria-label="Reject friend request"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Accepted Friends Feed */}
            <div className="space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#A4AEA5]">
                Your Circle ({data?.accepted.length ?? 0})
              </h2>

              {!data || data.accepted.length === 0 ? (
                <EmptyState
                  icon={<Users className="w-6 h-6" />}
                  title="Your circle is waiting"
                  description="Share your invite code with a friend to see each other's weekly workouts and send quick cheers."
                />
              ) : (
                data.accepted.map((friend) => (
                  <Card key={friend.friend_id} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold">{friend.name}</p>
                        <p className="text-[11px] text-[#A4AEA5]">
                          {friend.last_workout_title
                            ? `Last: ${friend.last_workout_title}`
                            : "Ready to move"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-[#B7FF00]">
                          {friend.weekly_minutes} min
                        </p>
                        <p className="text-[10px] text-[#A4AEA5]">
                          {friend.weekly_workouts} workouts this week
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1 border-t border-white/[0.06]">
                      {MOTIVATIONAL_REACTIONS.map((reaction) => (
                        <button
                          key={reaction}
                          type="button"
                          onClick={() => handleEncourage(friend.friend_id, reaction)}
                          className="text-[11px] px-2.5 py-1 rounded-full bg-white/[0.05] hover:bg-[#B7FF00]/15 hover:text-[#B7FF00] transition-colors"
                        >
                          {reaction}
                        </button>
                      ))}
                    </div>
                  </Card>
                ))
              )}
            </div>

            {/* Recent Encouragements */}
            {data && data.encouragements.length > 0 && (
              <Card className="space-y-2">
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-[#B7FF00]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#A4AEA5]">
                    Cheers Received
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.encouragements.slice(0, 6).map((enc) => (
                    <span
                      key={enc.id}
                      className="text-xs px-3 py-1 rounded-full bg-[#B7FF00]/10 text-[#B7FF00] font-semibold"
                    >
                      {enc.reaction}
                    </span>
                  ))}
                </div>
              </Card>
            )}
          </>
        )}
      </div>
    </MobileShell>
  );
}

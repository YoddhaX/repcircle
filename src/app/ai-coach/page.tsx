"use client";

import { useState } from "react";
import Link from "next/link";
import { Send, Sparkles } from "lucide-react";
import { MobileShell } from "@/components/layout/MobileShell";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedWorkoutTitle?: string;
}

const QUICK_PROMPTS = [
  "I missed my workout yesterday.",
  "I only have 5 minutes today.",
  "How do I stay consistent?",
  "Explain beginner squats safely.",
];

export default function AICoachPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hey there! I'm your RepCircle Coach. No pressure, no guilt—tell me how you're feeling today and we'll find a small, doable step together.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const history = messages
      .filter((m) => m.id !== "welcome")
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history }),
      });

      const data = (await res.json()) as {
        reply?: string;
        suggestedWorkoutTitle?: string;
        error?: string;
      };

      const replyText =
        data.reply ??
        data.error ??
        "That's completely okay! Let's start fresh today with a gentle 10-minute session.";

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: replyText,
          suggestedWorkoutTitle: data.suggestedWorkoutTitle,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            "I'm having a brief connection hiccup, but remember: even a 5-minute stretch counts today!",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <MobileShell>
      <div className="flex flex-col min-h-[calc(100vh-140px)] justify-between space-y-4">
        <div className="space-y-4">
          <header className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#B7FF00] text-[#101800] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold leading-tight">
                AI Fitness Companion
              </h1>
              <p className="text-xs text-[#A4AEA5]">
                Powered by Gemini • No medical claims
              </p>
            </div>
          </header>

          {/* Quick Prompts */}
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="shrink-0 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-[#0E1410] border border-white/[0.1] text-[#A4AEA5] hover:text-[#B7FF00] hover:border-[#B7FF00]/40 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex",
                  m.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {m.role === "user" ? (
                  <div className="max-w-[85%] rounded-[18px] rounded-br-[6px] bg-[#B7FF00] text-[#101800] font-semibold px-3.5 py-2.5 shadow-sm">
                    <p className="text-xs leading-relaxed whitespace-pre-wrap">
                      {m.content}
                    </p>
                  </div>
                ) : (
                  <Card className="max-w-[88%] p-3.5 space-y-2 rounded-bl-[6px]">
                    <p className="text-xs leading-relaxed whitespace-pre-wrap text-[#F4F7F2]">
                      {m.content}
                    </p>
                    {m.suggestedWorkoutTitle && (
                      <Link
                        href="/workouts"
                        className="inline-block text-[11px] font-bold text-[#B7FF00] underline underline-offset-2"
                      >
                        Try: {m.suggestedWorkoutTitle} →
                      </Link>
                    )}
                  </Card>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <Card className="px-4 py-2.5 text-xs text-[#A4AEA5]">
                  Thinking of a gentle plan...
                </Card>
              </div>
            )}
          </div>
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2 pt-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your routine..."
            maxLength={400}
            className="flex-1 rounded-[14px] bg-[#0E1410] border border-white/[0.12] px-4 py-3 text-xs text-[#F4F7F2] placeholder:text-[#A4AEA5]/50 focus:outline-none focus:border-[#B7FF00]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="w-11 h-11 rounded-[14px] bg-[#B7FF00] text-[#101800] flex items-center justify-center disabled:opacity-50"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </MobileShell>
  );
}

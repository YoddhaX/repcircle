"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useAnonymousAuth } from "@/hooks/useAnonymousAuth";
import { Card } from "@/components/ui/Card";

export default function HomePage() {
  const router = useRouter();
  const { loading, configured, profile, error } = useAnonymousAuth();

  useEffect(() => {
    if (loading || !configured || error) return;
    if (profile) {
      router.replace("/dashboard");
    } else {
      router.replace("/onboarding");
    }
  }, [loading, configured, profile, error, router]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 text-center space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-[#B7FF00] text-[#101800] flex items-center justify-center shadow-[0_0_40px_rgba(183,255,0,0.3)]">
        <Sparkles className="w-8 h-8" strokeWidth={2.3} />
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#F4F7F2]">
          RepCircle
        </h1>
        <p className="text-sm text-[#A4AEA5]">Every Rep Moves You Forward.</p>
      </div>

      {!configured ? (
        <Card className="text-left space-y-2 max-w-xs">
          <p className="text-xs font-bold text-[#B7FF00] uppercase tracking-wider">
            Setup Required
          </p>
          <p className="text-xs text-[#A4AEA5] leading-relaxed">
            Add <code className="text-[#F4F7F2]">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="text-[#F4F7F2]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
            <code className="text-[#F4F7F2]">.env.local</code> to connect your Supabase
            project.
          </p>
        </Card>
      ) : error ? (
        <Card className="text-left space-y-2 max-w-xs border-red-500/30">
          <p className="text-xs font-bold text-red-400">Connection Notice</p>
          <p className="text-xs text-[#A4AEA5]">{error}</p>
        </Card>
      ) : (
        <div className="flex items-center gap-2 text-xs text-[#A4AEA5]">
          <span className="w-2 h-2 rounded-full bg-[#B7FF00] animate-ping" />
          <span>Preparing your space...</span>
        </div>
      )}
    </div>
  );
}

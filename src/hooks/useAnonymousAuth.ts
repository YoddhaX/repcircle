"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";

interface AuthState {
  loading: boolean;
  configured: boolean;
  authenticated: boolean;
  profile: Profile | null;
  error: string | null;
  refreshProfile: () => Promise<Profile | null>;
}

export function useAnonymousAuth(): AuthState {
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async (): Promise<Profile | null> => {
    const res = await fetch("/api/users/me", { cache: "no-store" });
    if (res.status === 404) {
      setProfile(null);
      return null;
    }
    if (!res.ok) {
      let message = "Could not load profile";
      try {
        const body = (await res.json()) as { error?: string };
        if (body.error) message = body.error;
      } catch {
        // ignore JSON parse error
      }
      throw new Error(message);
    }
    const data = (await res.json()) as { profile: Profile | null };
    setProfile(data.profile);
    return data.profile;
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      if (!isSupabaseConfigured()) {
        if (active) {
          setConfigured(false);
          setLoading(false);
          setError("Supabase environment variables are not configured.");
        }
        return;
      }

      try {
        const supabase = createClient();
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          const { error: anonError } = await supabase.auth.signInAnonymously();
          if (anonError) throw anonError;
        }

        if (!active) return;
        setAuthenticated(true);
        await fetchProfile();
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Authentication failed");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    init();

    return () => {
      active = false;
    };
  }, [fetchProfile]);

  return {
    loading,
    configured,
    authenticated,
    profile,
    error,
    refreshProfile: fetchProfile,
  };
}

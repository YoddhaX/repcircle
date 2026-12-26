-- RepCircle Initial Database Schema
-- PostgreSQL / Supabase Migration

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 1 AND char_length(name) <= 60),
  fitness_level TEXT NOT NULL DEFAULT 'beginner' CHECK (fitness_level IN ('beginner', 'intermediate')),
  fitness_goal TEXT NOT NULL DEFAULT 'consistency' CHECK (fitness_goal IN ('consistency', 'fitness', 'strength', 'active')),
  daily_available_minutes INTEGER NOT NULL DEFAULT 10 CHECK (daily_available_minutes IN (5, 10, 15, 20, 30)),
  workout_location TEXT NOT NULL DEFAULT 'home' CHECK (workout_location IN ('home', 'gym')),
  available_equipment TEXT[] NOT NULL DEFAULT '{}',
  invite_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_invite_code ON public.profiles(invite_code);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_profiles_updated ON public.profiles;
CREATE TRIGGER on_profiles_updated
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 2. Workouts
CREATE TABLE IF NOT EXISTS public.workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Full Body', 'Upper Body', 'Lower Body', 'Core', 'Stretching', 'Cardio')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate')),
  duration INTEGER NOT NULL CHECK (duration IN (5, 10, 15, 20)),
  location TEXT NOT NULL DEFAULT 'any' CHECK (location IN ('home', 'gym', 'any')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workouts_category_difficulty ON public.workouts(category, difficulty, duration);

-- 3. Exercises
CREATE TABLE IF NOT EXISTS public.exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_id UUID NOT NULL REFERENCES public.workouts(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL,
  instructions TEXT NOT NULL,
  repetitions TEXT NOT NULL,
  duration INTEGER NOT NULL CHECK (duration > 0),
  rest_time INTEGER NOT NULL DEFAULT 15 CHECK (rest_time >= 0)
);

CREATE INDEX IF NOT EXISTS idx_exercises_workout_id ON public.exercises(workout_id, order_index);

-- 4. Workout Sessions
CREATE TABLE IF NOT EXISTS public.workout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  workout_id UUID NOT NULL REFERENCES public.workouts(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'skipped')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  duration_minutes INTEGER NOT NULL DEFAULT 0 CHECK (duration_minutes >= 0)
);

CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_id ON public.workout_sessions(user_id, completed_at DESC);

-- 5. Friendships
CREATE TABLE IF NOT EXISTS public.friendships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  friend_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT friendships_no_self CHECK (user_id <> friend_id),
  CONSTRAINT friendships_unique_pair UNIQUE (user_id, friend_id)
);

CREATE INDEX IF NOT EXISTS idx_friendships_user_id ON public.friendships(user_id, status);
CREATE INDEX IF NOT EXISTS idx_friendships_friend_id ON public.friendships(friend_id, status);

-- 6. Challenges
CREATE TABLE IF NOT EXISTS public.challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) >= 2 AND char_length(title) <= 100),
  description TEXT NOT NULL,
  target_minutes INTEGER NOT NULL CHECK (target_minutes > 0),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  invite_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT challenges_valid_dates CHECK (end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_challenges_status ON public.challenges(status, start_date DESC);

-- 7. Challenge Members
CREATE TABLE IF NOT EXISTS public.challenge_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT challenge_members_unique UNIQUE (challenge_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_challenge_members_user_id ON public.challenge_members(user_id);
CREATE INDEX IF NOT EXISTS idx_challenge_members_challenge_id ON public.challenge_members(challenge_id, progress DESC);

-- 8. Progress Entries
CREATE TABLE IF NOT EXISTS public.progress_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  activity_date DATE NOT NULL,
  completed_minutes INTEGER NOT NULL DEFAULT 0 CHECK (completed_minutes >= 0),
  completed_workouts INTEGER NOT NULL DEFAULT 0 CHECK (completed_workouts >= 0),
  CONSTRAINT progress_entries_unique_day UNIQUE (user_id, activity_date)
);

CREATE INDEX IF NOT EXISTS idx_progress_entries_user_date ON public.progress_entries(user_id, activity_date DESC);

-- 9. Encouragements
CREATE TABLE IF NOT EXISTS public.encouragements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reaction TEXT NOT NULL CHECK (char_length(trim(reaction)) >= 1 AND char_length(reaction) <= 32),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT encouragements_no_self CHECK (sender_id <> receiver_id)
);

CREATE INDEX IF NOT EXISTS idx_encouragements_receiver ON public.encouragements(receiver_id, created_at DESC);

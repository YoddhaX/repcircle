-- RepCircle Row Level Security Policies & Helper Functions

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.encouragements ENABLE ROW LEVEL SECURITY;

-- Helper: Check if two users are accepted friends
CREATE OR REPLACE FUNCTION public.are_friends(user_a UUID, user_b UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.friendships f
    WHERE f.status = 'accepted'
      AND (
        (f.user_id = user_a AND f.friend_id = user_b)
        OR (f.user_id = user_b AND f.friend_id = user_a)
      )
  );
$$;

-- Helper: Safe invite code lookup (returns only id, name, fitness_level)
CREATE OR REPLACE FUNCTION public.find_user_by_invite_code(p_code TEXT)
RETURNS TABLE (id UUID, name TEXT, fitness_level TEXT)
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT p.id, p.name, p.fitness_level
  FROM public.profiles p
  WHERE upper(p.invite_code) = upper(trim(p_code))
  LIMIT 1;
$$;

-- PROFILES POLICIES
DROP POLICY IF EXISTS "Users can view own profile or connected friends" ON public.profiles;
CREATE POLICY "Users can view own profile or connected friends"
  ON public.profiles FOR SELECT
  USING (
    auth.uid() = id
    OR EXISTS (
      SELECT 1 FROM public.friendships f
      WHERE f.status IN ('accepted', 'pending')
        AND ((f.user_id = auth.uid() AND f.friend_id = profiles.id)
          OR (f.friend_id = auth.uid() AND f.user_id = profiles.id))
    )
    OR EXISTS (
      SELECT 1 FROM public.challenge_members cm1
      JOIN public.challenge_members cm2 ON cm1.challenge_id = cm2.challenge_id
      WHERE cm1.user_id = auth.uid() AND cm2.user_id = profiles.id
    )
  );

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- WORKOUTS & EXERCISES (Catalog readable by authenticated users)
DROP POLICY IF EXISTS "Authenticated users can read workouts" ON public.workouts;
CREATE POLICY "Authenticated users can read workouts"
  ON public.workouts FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can read exercises" ON public.exercises;
CREATE POLICY "Authenticated users can read exercises"
  ON public.exercises FOR SELECT
  USING (auth.role() = 'authenticated');

-- WORKOUT SESSIONS
DROP POLICY IF EXISTS "Users can view own or friends completed sessions" ON public.workout_sessions;
CREATE POLICY "Users can view own or friends completed sessions"
  ON public.workout_sessions FOR SELECT
  USING (
    auth.uid() = user_id
    OR (status = 'completed' AND public.are_friends(auth.uid(), user_id))
  );

DROP POLICY IF EXISTS "Users can insert own sessions" ON public.workout_sessions;
CREATE POLICY "Users can insert own sessions"
  ON public.workout_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own sessions" ON public.workout_sessions;
CREATE POLICY "Users can update own sessions"
  ON public.workout_sessions FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- FRIENDSHIPS
DROP POLICY IF EXISTS "Users can view own friendships" ON public.friendships;
CREATE POLICY "Users can view own friendships"
  ON public.friendships FOR SELECT
  USING (auth.uid() = user_id OR auth.uid() = friend_id);

DROP POLICY IF EXISTS "Users can create friend requests" ON public.friendships;
CREATE POLICY "Users can create friend requests"
  ON public.friendships FOR INSERT
  WITH CHECK (auth.uid() = user_id AND user_id <> friend_id);

DROP POLICY IF EXISTS "Users can update involved friendships" ON public.friendships;
CREATE POLICY "Users can update involved friendships"
  ON public.friendships FOR UPDATE
  USING (auth.uid() = friend_id OR auth.uid() = user_id)
  WITH CHECK (auth.uid() = friend_id OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete involved friendships" ON public.friendships;
CREATE POLICY "Users can delete involved friendships"
  ON public.friendships FOR DELETE
  USING (auth.uid() = user_id OR auth.uid() = friend_id);

-- CHALLENGES
DROP POLICY IF EXISTS "Authenticated users can view active or joined challenges" ON public.challenges;
CREATE POLICY "Authenticated users can view active or joined challenges"
  ON public.challenges FOR SELECT
  USING (
    auth.role() = 'authenticated' AND (
      status = 'active'
      OR creator_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.challenge_members cm
        WHERE cm.challenge_id = challenges.id AND cm.user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "Users can create challenges" ON public.challenges;
CREATE POLICY "Users can create challenges"
  ON public.challenges FOR INSERT
  WITH CHECK (auth.uid() = creator_id);

DROP POLICY IF EXISTS "Creators can update own challenges" ON public.challenges;
CREATE POLICY "Creators can update own challenges"
  ON public.challenges FOR UPDATE
  USING (auth.uid() = creator_id)
  WITH CHECK (auth.uid() = creator_id);

-- CHALLENGE MEMBERS
DROP POLICY IF EXISTS "Users can view challenge members for visible challenges" ON public.challenge_members;
CREATE POLICY "Users can view challenge members for visible challenges"
  ON public.challenge_members FOR SELECT
  USING (
    auth.role() = 'authenticated' AND (
      user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.challenges c
        WHERE c.id = challenge_members.challenge_id
          AND (c.status = 'active' OR c.creator_id = auth.uid())
      )
    )
  );

DROP POLICY IF EXISTS "Users can join challenges as themselves" ON public.challenge_members;
CREATE POLICY "Users can join challenges as themselves"
  ON public.challenge_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own challenge progress" ON public.challenge_members;
CREATE POLICY "Users can update own challenge progress"
  ON public.challenge_members FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- PROGRESS ENTRIES
DROP POLICY IF EXISTS "Users can view own or friends progress" ON public.progress_entries;
CREATE POLICY "Users can view own or friends progress"
  ON public.progress_entries FOR SELECT
  USING (
    auth.uid() = user_id
    OR public.are_friends(auth.uid(), user_id)
  );

DROP POLICY IF EXISTS "Users can insert own progress" ON public.progress_entries;
CREATE POLICY "Users can insert own progress"
  ON public.progress_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own progress" ON public.progress_entries;
CREATE POLICY "Users can update own progress"
  ON public.progress_entries FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ENCOURAGEMENTS
DROP POLICY IF EXISTS "Users can view sent or received encouragements" ON public.encouragements;
CREATE POLICY "Users can view sent or received encouragements"
  ON public.encouragements FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

DROP POLICY IF EXISTS "Friends can send encouragements" ON public.encouragements;
CREATE POLICY "Friends can send encouragements"
  ON public.encouragements FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id
    AND sender_id <> receiver_id
    AND public.are_friends(sender_id, receiver_id)
  );

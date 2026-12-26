export type FitnessLevel = "beginner" | "intermediate";
export type FitnessGoal = "consistency" | "fitness" | "strength" | "active";
export type WorkoutLocation = "home" | "gym";

export type WorkoutCategory =
  | "Full Body"
  | "Upper Body"
  | "Lower Body"
  | "Core"
  | "Stretching"
  | "Cardio";

export type WorkoutDifficulty = "Beginner" | "Intermediate";
export type WorkoutDuration = 5 | 10 | 15 | 20;

export interface Profile {
  id: string;
  name: string;
  fitness_level: FitnessLevel;
  fitness_goal: FitnessGoal;
  daily_available_minutes: number;
  workout_location: WorkoutLocation;
  available_equipment: string[];
  invite_code: string;
  created_at: string;
  updated_at: string;
}

export interface Workout {
  id: string;
  title: string;
  description: string;
  category: WorkoutCategory;
  difficulty: WorkoutDifficulty;
  duration: WorkoutDuration;
  location: "home" | "gym" | "any";
  created_at: string;
  exercises?: Exercise[];
}

export interface Exercise {
  id: string;
  workout_id: string;
  order_index: number;
  title: string;
  instructions: string;
  repetitions: string;
  duration: number;
  rest_time: number;
}

export interface WorkoutSession {
  id: string;
  user_id: string;
  workout_id: string;
  status: "in_progress" | "completed" | "skipped";
  started_at: string;
  completed_at: string | null;
  duration_minutes: number;
  workout?: Pick<Workout, "id" | "title" | "category" | "duration">;
}

export interface Friendship {
  id: string;
  user_id: string;
  friend_id: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
}

export interface Challenge {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  target_minutes: number;
  start_date: string;
  end_date: string;
  status: "active" | "completed";
  invite_code: string;
  created_at: string;
}

export interface ChallengeMember {
  id: string;
  challenge_id: string;
  user_id: string;
  progress: number;
  joined_at: string;
  profile?: Pick<Profile, "id" | "name" | "fitness_level">;
}

export interface ProgressEntry {
  id: string;
  user_id: string;
  activity_date: string;
  completed_minutes: number;
  completed_workouts: number;
}

export interface Encouragement {
  id: string;
  sender_id: string;
  receiver_id: string;
  reaction: string;
  created_at: string;
}

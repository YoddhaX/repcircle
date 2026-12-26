import type {
  FitnessGoal,
  FitnessLevel,
  WorkoutCategory,
  WorkoutDifficulty,
  WorkoutDuration,
  WorkoutLocation,
} from "@/types/database";

export const FITNESS_LEVELS: { value: FitnessLevel; label: string; description: string }[] = [
  {
    value: "beginner",
    label: "Just Starting",
    description: "New to regular workouts or getting back after a break",
  },
  {
    value: "intermediate",
    label: "Building Momentum",
    description: "Comfortable with basic movements and ready for steady circuits",
  },
];

export const FITNESS_GOALS: { value: FitnessGoal; label: string; subtitle: string }[] = [
  { value: "consistency", label: "Build Consistency", subtitle: "Show up a little bit every day" },
  { value: "fitness", label: "Improve Fitness", subtitle: "Boost daily energy and stamina" },
  { value: "strength", label: "Build Strength", subtitle: "Feel stronger in everyday life" },
  { value: "active", label: "Stay Active", subtitle: "Keep moving without pressure" },
];

export const DAILY_TIME_OPTIONS = [5, 10, 15, 20, 30] as const;

export const WORKOUT_LOCATIONS: { value: WorkoutLocation; label: string; subtitle: string }[] = [
  { value: "home", label: "At Home", subtitle: "Zero commute, minimal space needed" },
  { value: "gym", label: "At the Gym", subtitle: "Access to weights and machines" },
];

export const EQUIPMENT_OPTIONS = [
  "No Equipment",
  "Yoga Mat",
  "Dumbbells",
  "Resistance Bands",
  "Pull-up Bar",
  "Kettlebell",
] as const;

export const WORKOUT_CATEGORIES: WorkoutCategory[] = [
  "Full Body",
  "Upper Body",
  "Lower Body",
  "Core",
  "Stretching",
  "Cardio",
];

export const WORKOUT_DIFFICULTIES: WorkoutDifficulty[] = ["Beginner", "Intermediate"];
export const WORKOUT_DURATIONS: WorkoutDuration[] = [5, 10, 15, 20];

export const MOTIVATIONAL_REACTIONS = [
  "🔥 Strong!",
  "👏 Proud of you!",
  "⚡ Keep going!",
  "💚 RepCircle!",
] as const;

export const CHALLENGE_PRESETS = [
  {
    title: "5-Day Consistency Challenge",
    description: "Complete 50 active minutes over 5 days — 10 minutes a day is enough.",
    target_minutes: 50,
    days: 5,
  },
  {
    title: "100 Minutes Together",
    description: "Build momentum with friends toward 100 mindful movement minutes.",
    target_minutes: 100,
    days: 10,
  },
  {
    title: "7-Day Movement Challenge",
    description: "One small movement session every day for a week. No pressure, just progress.",
    target_minutes: 70,
    days: 7,
  },
  {
    title: "Weekend Workout Challenge",
    description: "Show up for 20 active minutes across Saturday and Sunday.",
    target_minutes: 20,
    days: 3,
  },
] as const;

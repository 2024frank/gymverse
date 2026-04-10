// ── Yuhonas Free Exercise DB ─────────────────────────────────────────────────
export interface RawExercise {
  id: string;
  name: string;
  aliases: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  force: string | null;
  level: string;
  mechanic: string | null;
  equipment: string | null;
  category: string;
  instructions: string[];
  images: string[];
}

export interface Exercise extends Omit<RawExercise, 'images'> {
  images: string[]; // full CDN URLs
}

// ── Workout & Session ────────────────────────────────────────────────────────
export interface WorkoutExercise {
  id: string;
  workoutId: string;
  exerciseId: string;
  exerciseName: string;
  order: number;
  targetSets: number;
  targetReps: string;
  targetWeight: number | null;
  notes: string | null;
}

export interface Workout {
  id: string;
  name: string;
  description: string | null;
  exercises: WorkoutExercise[];
  createdAt: string;
  updatedAt: string;
  _count?: { sessions: number };
}

export interface SessionSet {
  id: string;
  sessionId: string;
  exerciseId: string;
  exerciseName: string;
  setNumber: number;
  reps: number | null;
  weight: number | null;
  duration: number | null;
  completed: boolean;
  completedAt: string | null;
}

export interface WorkoutSession {
  id: string;
  workoutId: string;
  startedAt: string;
  completedAt: string | null;
  duration: number | null;
  notes: string | null;
  sets: SessionSet[];
  workout?: Workout;
}

export interface PersonalRecord {
  id: string;
  exerciseId: string;
  exerciseName: string;
  weight: number | null;
  reps: number | null;
  oneRepMax: number | null;
  achievedAt: string;
  sessionId: string | null;
}

// ── UI helpers ───────────────────────────────────────────────────────────────
export type MuscleGroup =
  | 'abdominals' | 'abductors' | 'adductors' | 'biceps'
  | 'calves' | 'chest' | 'forearms' | 'glutes'
  | 'hamstrings' | 'lats' | 'lower back' | 'middle back'
  | 'neck' | 'quadriceps' | 'shoulders' | 'traps' | 'triceps';

export type EquipmentType =
  | 'barbell' | 'cable' | 'dumbbell' | 'e-z curl bar'
  | 'exercise ball' | 'foam roll' | 'kettlebell' | 'machine'
  | 'medicine ball' | 'other' | 'bands' | 'body only';

export type ExerciseCategory =
  | 'cardio' | 'olympic weightlifting' | 'plyometrics'
  | 'powerlifting' | 'strength' | 'stretching' | 'strongman';

export type ExerciseLevel = 'beginner' | 'intermediate' | 'expert';

export interface ExerciseFilters {
  search: string;
  muscle: string;
  equipment: string;
  category: string;
  level: string;
}

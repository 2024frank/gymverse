// ── ExerciseDB (exercisedb-api.vercel.app) ───────────────────────────────────
export interface RawExerciseDB {
  exerciseId:       string;
  name:             string;
  gifUrl:           string;
  bodyPart:         string;   // "waist", "chest", "upper arms", …
  target:           string;   // primary muscle
  secondaryMuscles: string[];
  instructions:     string[];
  equipment:        string;
}

/** Normalised shape used everywhere in the app */
export interface Exercise {
  id:               string;
  name:             string;
  gifUrl:           string;
  bodyPart:         string;
  primaryMuscles:   string[];   // [target]
  secondaryMuscles: string[];
  instructions:     string[];
  equipment:        string;
  // aliases kept for compatibility with AddToWorkoutButton etc.
  aliases:          string[];
  // Yuhonas-compat fields (derived)
  category:         string;   // same as bodyPart
  level:            string;   // always "intermediate" – ExerciseDB has no level
  images:           string[]; // [gifUrl] for backward compat
  force:            string | null;
  mechanic:         string | null;
}

// ── Workout & Session ────────────────────────────────────────────────────────
export interface WorkoutExercise {
  id:           string;
  workoutId:    string;
  exerciseId:   string;
  exerciseName: string;
  order:        number;
  targetSets:   number;
  targetReps:   string;
  targetWeight: number | null;
  notes:        string | null;
}

export interface Workout {
  id:          string;
  name:        string;
  description: string | null;
  exercises:   WorkoutExercise[];
  createdAt:   string;
  updatedAt:   string;
  _count?:     { sessions: number };
}

export interface SessionSet {
  id:           string;
  sessionId:    string;
  exerciseId:   string;
  exerciseName: string;
  setNumber:    number;
  reps:         number | null;
  weight:       number | null;
  duration:     number | null;
  completed:    boolean;
  completedAt:  string | null;
}

export interface WorkoutSession {
  id:          string;
  workoutId:   string;
  startedAt:   string;
  completedAt: string | null;
  duration:    number | null;
  notes:       string | null;
  sets:        SessionSet[];
  workout?:    Workout;
}

export interface PersonalRecord {
  id:           string;
  exerciseId:   string;
  exerciseName: string;
  weight:       number | null;
  reps:         number | null;
  oneRepMax:    number | null;
  achievedAt:   string;
  sessionId:    string | null;
}

// ── Filter helpers ───────────────────────────────────────────────────────────
export interface ExerciseFilters {
  search:    string;
  muscle:    string;
  equipment: string;
  category:  string;
  level:     string;
}

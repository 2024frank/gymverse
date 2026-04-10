import type { Exercise, RawExercise } from '@/types';

const YUHONAS_JSON_URL =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';

export const YUHONAS_IMAGE_BASE =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';

/** In-process cache so we only fetch once per server lifetime */
let _cache: Exercise[] | null = null;

function normalise(raw: RawExercise): Exercise {
  return {
    ...raw,
    images: raw.images.map((img) => `${YUHONAS_IMAGE_BASE}/${img}`),
  };
}

export async function getAllExercises(): Promise<Exercise[]> {
  if (_cache) return _cache;

  const res = await fetch(YUHONAS_JSON_URL, {
    // Next.js will revalidate this at most once per day
    next: { revalidate: 86_400 },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch exercise data: ${res.statusText}`);
  }

  const raw: RawExercise[] = await res.json();
  _cache = raw.map(normalise);
  return _cache;
}

export async function getExerciseById(id: string): Promise<Exercise | null> {
  const all = await getAllExercises();
  return all.find((e) => e.id === id) ?? null;
}

export async function searchExercises(params: {
  search?: string;
  muscle?: string;
  equipment?: string;
  category?: string;
  level?: string;
  page?: number;
  limit?: number;
}): Promise<{ exercises: Exercise[]; total: number; pages: number }> {
  let exercises = await getAllExercises();

  if (params.search) {
    const q = params.search.toLowerCase();
    exercises = exercises.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
        e.aliases.some((a) => a.toLowerCase().includes(q)),
    );
  }

  if (params.muscle) {
    const m = params.muscle.toLowerCase();
    exercises = exercises.filter(
      (e) =>
        e.primaryMuscles.some((pm) => pm.toLowerCase() === m) ||
        e.secondaryMuscles.some((sm) => sm.toLowerCase() === m),
    );
  }

  if (params.equipment) {
    exercises = exercises.filter(
      (e) => e.equipment?.toLowerCase() === params.equipment!.toLowerCase(),
    );
  }

  if (params.category) {
    exercises = exercises.filter(
      (e) => e.category.toLowerCase() === params.category!.toLowerCase(),
    );
  }

  if (params.level) {
    exercises = exercises.filter(
      (e) => e.level.toLowerCase() === params.level!.toLowerCase(),
    );
  }

  const total = exercises.length;
  const limit = params.limit ?? 24;
  const page  = params.page  ?? 1;
  const pages = Math.ceil(total / limit);
  const start = (page - 1) * limit;

  return { exercises: exercises.slice(start, start + limit), total, pages };
}

export async function getFilterOptions(): Promise<{
  muscles: string[];
  equipment: string[];
  categories: string[];
  levels: string[];
}> {
  const all = await getAllExercises();

  const muscleSet    = new Set<string>();
  const equipmentSet = new Set<string>();
  const categorySet  = new Set<string>();
  const levelSet     = new Set<string>();

  for (const e of all) {
    e.primaryMuscles.forEach((m) => muscleSet.add(m));
    e.secondaryMuscles.forEach((m) => muscleSet.add(m));
    if (e.equipment) equipmentSet.add(e.equipment);
    categorySet.add(e.category);
    levelSet.add(e.level);
  }

  return {
    muscles:    [...muscleSet].sort(),
    equipment:  [...equipmentSet].sort(),
    categories: [...categorySet].sort(),
    levels:     ['beginner', 'intermediate', 'expert'],
  };
}

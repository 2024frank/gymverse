import type { Exercise, RawExerciseDB } from '@/types';

/**
 * ExerciseDB – free, no API key, 1300+ exercises with animated GIFs.
 * Source: https://exercisedb-api.vercel.app  (open-source, MIT)
 * GIFs:   https://v2.exercisedb.io/image/<id>.gif
 */
const EXERCISEDB_URL =
  'https://exercisedb-api.vercel.app/api/v2/exercises?limit=1300&offset=0';

/** In-process cache – fetched once per server lifetime */
let _cache: Exercise[] | null = null;

function normalise(raw: RawExerciseDB): Exercise {
  return {
    id:               raw.exerciseId,
    name:             raw.name,
    gifUrl:           raw.gifUrl,
    bodyPart:         raw.bodyPart,
    primaryMuscles:   [raw.target],
    secondaryMuscles: raw.secondaryMuscles,
    instructions:     raw.instructions,
    equipment:        raw.equipment,
    aliases:          [],
    category:         raw.bodyPart,
    level:            'intermediate',
    images:           [raw.gifUrl],
    force:            null,
    mechanic:         null,
  };
}

export async function getAllExercises(): Promise<Exercise[]> {
  if (_cache) return _cache;

  const res = await fetch(EXERCISEDB_URL, {
    next: { revalidate: 86_400 }, // Next.js 24-h cache
    headers: { 'Accept': 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`ExerciseDB fetch failed: ${res.status} ${res.statusText}`);
  }

  const json = await res.json();
  // API returns { success, data: [...] } or plain array depending on version
  const raw: RawExerciseDB[] = Array.isArray(json) ? json : (json.data ?? []);
  _cache = raw.map(normalise);
  return _cache;
}

export async function getExerciseById(id: string): Promise<Exercise | null> {
  const all = await getAllExercises();
  return all.find((e) => e.id === id) ?? null;
}

export async function searchExercises(params: {
  search?:    string;
  muscle?:    string;
  equipment?: string;
  category?:  string;
  level?:     string;
  page?:      number;
  limit?:     number;
}): Promise<{ exercises: Exercise[]; total: number; pages: number }> {
  let exercises = await getAllExercises();

  if (params.search) {
    const q = params.search.toLowerCase();
    exercises = exercises.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
        e.secondaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
        e.bodyPart.toLowerCase().includes(q) ||
        e.equipment.toLowerCase().includes(q),
    );
  }

  if (params.muscle) {
    const m = params.muscle.toLowerCase();
    exercises = exercises.filter(
      (e) =>
        e.primaryMuscles.some((pm) => pm.toLowerCase() === m) ||
        e.secondaryMuscles.some((sm) => sm.toLowerCase() === m) ||
        e.bodyPart.toLowerCase() === m,
    );
  }

  if (params.equipment) {
    exercises = exercises.filter(
      (e) => e.equipment.toLowerCase() === params.equipment!.toLowerCase(),
    );
  }

  if (params.category) {
    exercises = exercises.filter(
      (e) => e.bodyPart.toLowerCase() === params.category!.toLowerCase(),
    );
  }

  const total  = exercises.length;
  const limit  = params.limit ?? 24;
  const page   = params.page  ?? 1;
  const pages  = Math.ceil(total / limit);
  const start  = (page - 1) * limit;

  return { exercises: exercises.slice(start, start + limit), total, pages };
}

export async function getFilterOptions(): Promise<{
  muscles:    string[];
  equipment:  string[];
  categories: string[];
  levels:     string[];
}> {
  const all = await getAllExercises();

  const muscleSet    = new Set<string>();
  const equipmentSet = new Set<string>();
  const categorySet  = new Set<string>();

  for (const e of all) {
    e.primaryMuscles.forEach((m) => muscleSet.add(m));
    e.secondaryMuscles.forEach((m) => muscleSet.add(m));
    equipmentSet.add(e.equipment);
    categorySet.add(e.bodyPart);
  }

  return {
    muscles:    [...muscleSet].sort(),
    equipment:  [...equipmentSet].sort(),
    categories: [...categorySet].sort(),
    levels:     [],          // ExerciseDB has no difficulty levels
  };
}

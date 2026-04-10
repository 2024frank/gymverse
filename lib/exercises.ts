import exerciseData from "@/data/exercises.json";

export type ExerciseVisual = {
  id: string;
  url: string;
  alt: string;
};

export type ExerciseRecord = {
  id: string;
  sourceId: string;
  name: string;
  category: string | null;
  equipment: string | null;
  force: string | null;
  level: string | null;
  mechanic: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  visuals: ExerciseVisual[];
  formTips: string[];
  searchIndex: string;
};

export type ExerciseFilters = {
  query: string;
  muscle: string;
  category: string;
  equipment: string;
  limit: number;
};

type SearchParamValue = string | string[] | undefined;
type SearchParamsShape = Record<string, SearchParamValue>;

const exercises = exerciseData as ExerciseRecord[];
const exerciseMap = new Map(exercises.map((exercise) => [exercise.id, exercise]));

function firstValue(value: SearchParamValue) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function sortValues(values: Iterable<string>) {
  return [...new Set(values)].sort((left, right) => left.localeCompare(right));
}

export function formatDisplayLabel(value: string | null | undefined) {
  if (!value) {
    return "None listed";
  }

  return value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => {
      if (word.length <= 2) {
        return word.toUpperCase();
      }

      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

export function getAllExercises() {
  return exercises;
}

export function getExerciseFilterOptions() {
  return {
    muscles: sortValues(
      exercises.flatMap((exercise) => [
        ...exercise.primaryMuscles,
        ...exercise.secondaryMuscles,
      ]),
    ),
    categories: sortValues(
      exercises
        .map((exercise) => exercise.category)
        .filter((value): value is string => Boolean(value)),
    ),
    equipment: sortValues(
      exercises
        .map((exercise) => exercise.equipment)
        .filter((value): value is string => Boolean(value)),
    ),
  };
}

export function getCatalogStats(records = exercises) {
  return {
    totalExercises: records.length,
    muscleGroups: new Set(
      records.flatMap((exercise) => [
        ...exercise.primaryMuscles,
        ...exercise.secondaryMuscles,
      ]),
    ).size,
    visualsReady: records.filter((exercise) => exercise.visuals.length > 0).length,
    gearOptions: new Set(
      records
        .map((exercise) => exercise.equipment)
        .filter((value): value is string => Boolean(value)),
    ).size,
  };
}

export function getCategoryBreakdown(records = exercises) {
  const categoryMap = new Map<string, number>();

  for (const exercise of records) {
    const key = exercise.category ?? "uncategorized";
    categoryMap.set(key, (categoryMap.get(key) ?? 0) + 1);
  }

  return [...categoryMap.entries()]
    .map(([key, count]) => ({ key, label: formatDisplayLabel(key), count }))
    .sort((left, right) => right.count - left.count);
}

export function parseExerciseFilters(searchParams: SearchParamsShape | URLSearchParams) {
  const getValue = (key: string) => {
    if (searchParams instanceof URLSearchParams) {
      return searchParams.get(key) ?? "";
    }

    return firstValue(searchParams[key]);
  };

  const query = getValue("q").trim();
  const muscle = getValue("muscle").trim().toLowerCase();
  const category = getValue("category").trim().toLowerCase();
  const equipment = getValue("equipment").trim().toLowerCase();
  const rawLimit = Number.parseInt(getValue("limit"), 10);

  return {
    query,
    muscle,
    category,
    equipment,
    limit: Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 120) : 24,
  } satisfies ExerciseFilters;
}

export function filterExercises(filters: ExerciseFilters) {
  const query = filters.query.toLowerCase();

  return exercises.filter((exercise) => {
    if (query && !exercise.searchIndex.includes(query)) {
      return false;
    }

    if (filters.muscle) {
      const muscles = [
        ...exercise.primaryMuscles.map((muscle) => muscle.toLowerCase()),
        ...exercise.secondaryMuscles.map((muscle) => muscle.toLowerCase()),
      ];

      if (!muscles.includes(filters.muscle)) {
        return false;
      }
    }

    if (filters.category && exercise.category?.toLowerCase() !== filters.category) {
      return false;
    }

    if (filters.equipment && exercise.equipment?.toLowerCase() !== filters.equipment) {
      return false;
    }

    return true;
  });
}

export function getExerciseById(id: string) {
  return exerciseMap.get(id) ?? null;
}

#!/usr/bin/env node

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const SOURCE_URL =
  "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json";
const IMAGE_BASE_URL =
  "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises";

function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

function toSearchIndex(exercise) {
  return [
    exercise.name,
    exercise.category,
    exercise.equipment,
    exercise.force,
    exercise.level,
    exercise.mechanic,
    ...exercise.primaryMuscles,
    ...exercise.secondaryMuscles,
    ...exercise.instructions,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function normalizeExercises(rawExercises) {
  const slugs = new Set();

  return rawExercises.map((exercise) => {
    const baseSlug = slugify(exercise.id || exercise.name);
    let slug = baseSlug;
    let suffix = 2;

    while (slugs.has(slug)) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    slugs.add(slug);

    const visuals = (exercise.images ?? []).map((imagePath, index) => ({
      id: `${slug}-${index + 1}`,
      url: `${IMAGE_BASE_URL}/${imagePath}`,
      alt: `${exercise.name} visual ${index + 1}`,
    }));

    const normalized = {
      id: slug,
      sourceId: exercise.id,
      name: exercise.name,
      category: exercise.category ?? null,
      equipment: exercise.equipment ?? null,
      force: exercise.force ?? null,
      level: exercise.level ?? null,
      mechanic: exercise.mechanic ?? null,
      primaryMuscles: exercise.primaryMuscles ?? [],
      secondaryMuscles: exercise.secondaryMuscles ?? [],
      instructions: exercise.instructions ?? [],
      visuals,
      formTips: [],
    };

    return {
      ...normalized,
      searchIndex: toSearchIndex(normalized),
    };
  });
}

async function main() {
  const response = await fetch(SOURCE_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch dataset: ${response.status} ${response.statusText}`);
  }

  const rawExercises = await response.json();
  const normalizedExercises = normalizeExercises(rawExercises);

  const sourceDir = path.join(rootDir, "data", "source");
  const normalizedDir = path.join(rootDir, "data");

  await mkdir(sourceDir, { recursive: true });
  await mkdir(normalizedDir, { recursive: true });

  await writeFile(
    path.join(sourceDir, "yuhonas-exercises.json"),
    `${JSON.stringify(rawExercises, null, 2)}\n`,
    "utf8",
  );

  await writeFile(
    path.join(normalizedDir, "exercises.json"),
    `${JSON.stringify(normalizedExercises, null, 2)}\n`,
    "utf8",
  );

  console.log(`Synced ${normalizedExercises.length} exercises from Yuhonas Free Exercise DB.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

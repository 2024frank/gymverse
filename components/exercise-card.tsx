import Image from "next/image";
import Link from "next/link";
import { AddToLoadoutButton } from "@/components/add-to-loadout-button";
import { formatDisplayLabel, type ExerciseRecord } from "@/lib/exercises";

type ExerciseCardProps = {
  exercise: ExerciseRecord;
};

export function ExerciseCard({ exercise }: ExerciseCardProps) {
  const heroVisual = exercise.visuals[0];

  return (
    <article className="retro-panel flex h-full flex-col overflow-hidden">
      <div className="relative h-48 border-b-[3px] border-[var(--line)] bg-[var(--hud-bg-soft)]">
        {heroVisual ? (
          <Image
            src={heroVisual.url}
            alt={heroVisual.alt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm uppercase tracking-[0.22em] text-[var(--muted)]">
            No visual ready
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 px-5 py-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="scan-text text-[10px]">{formatDisplayLabel(exercise.category)}</p>
            <h3 className="mt-2 text-2xl font-semibold leading-tight">{exercise.name}</h3>
          </div>
          <span className="retro-chip px-3 py-2 text-xs uppercase tracking-[0.16em] text-[var(--accent-2)]">
            {formatDisplayLabel(exercise.level)}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {exercise.primaryMuscles.slice(0, 2).map((muscle) => (
            <span
              key={muscle}
              className="retro-chip px-3 py-2 text-xs uppercase tracking-[0.14em]"
            >
              {formatDisplayLabel(muscle)}
            </span>
          ))}
          {exercise.equipment ? (
            <span className="retro-chip px-3 py-2 text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
              {formatDisplayLabel(exercise.equipment)}
            </span>
          ) : null}
        </div>

        <ol className="space-y-2 text-sm text-[var(--muted)]">
          {exercise.instructions.slice(0, 2).map((instruction, index) => (
            <li key={`${exercise.id}-${index}`} className="flex gap-3">
              <span className="pixel-heading text-[10px] text-[var(--accent)]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{instruction}</span>
            </li>
          ))}
        </ol>

        <div className="mt-auto flex flex-wrap gap-3">
          <Link
            href={`/exercises/${exercise.id}`}
            className="retro-button inline-flex items-center justify-center px-4 py-3 text-[11px] uppercase tracking-[0.22em]"
          >
            View Detail
          </Link>
          <AddToLoadoutButton
            compact
            exercise={{
              id: exercise.id,
              name: exercise.name,
              category: exercise.category,
              equipment: exercise.equipment,
              primaryMuscles: exercise.primaryMuscles,
              visualUrl: heroVisual?.url ?? null,
            }}
          />
        </div>
      </div>
    </article>
  );
}

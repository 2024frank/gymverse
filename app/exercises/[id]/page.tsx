import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToLoadoutButton } from "@/components/add-to-loadout-button";
import { WorkoutLoadoutPanel } from "@/components/workout-loadout-panel";
import { formatDisplayLabel, getExerciseById } from "@/lib/exercises";

type ExerciseDetailPageProps = {
  params: Promise<{ id: string }>;
};

function DetailRow({
  label,
  value,
}: Readonly<{ label: string; value: string }>) {
  return (
    <div className="retro-chip px-4 py-4">
      <p className="scan-text text-[10px]">{label}</p>
      <p className="mt-2 text-lg font-semibold">{value}</p>
    </div>
  );
}

export default async function ExerciseDetailPage({
  params,
}: ExerciseDetailPageProps) {
  const { id } = await params;
  const exercise = getExerciseById(id);

  if (!exercise) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="retro-button secondary inline-flex items-center justify-center px-4 py-3 text-[11px] uppercase tracking-[0.2em]"
      >
        Back To Mission Board
      </Link>

      <section className="retro-panel mt-6 overflow-hidden">
        <div className="grid gap-6 px-5 py-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
          <div>
            <p className="scan-text text-[11px]">Exercise Detail</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
              {exercise.name}
            </h1>
            <div className="mt-5 flex flex-wrap gap-2">
              {exercise.primaryMuscles.map((muscle) => (
                <span
                  key={muscle}
                  className="retro-chip px-3 py-2 text-xs uppercase tracking-[0.14em]"
                >
                  {formatDisplayLabel(muscle)}
                </span>
              ))}
              {exercise.secondaryMuscles.map((muscle) => (
                <span
                  key={muscle}
                  className="retro-chip px-3 py-2 text-xs uppercase tracking-[0.14em] text-[var(--muted)]"
                >
                  {formatDisplayLabel(muscle)}
                </span>
              ))}
            </div>
            <p className="mt-5 max-w-3xl text-lg text-[var(--muted)]">
              Built from our normalized Yuhonas data layer, this page keeps equipment, category,
              instructions, visuals, and future form tips in one stable structure.
            </p>
          </div>

          <div className="retro-chip space-y-4 px-5 py-5">
            <p className="scan-text text-[10px]">Quick Add</p>
            <p className="text-sm text-[var(--muted)]">
              Slot this movement into your workout loadout, then keep stacking the mission plan.
            </p>
            <AddToLoadoutButton
              exercise={{
                id: exercise.id,
                name: exercise.name,
                category: exercise.category,
                equipment: exercise.equipment,
                primaryMuscles: exercise.primaryMuscles,
                visualUrl: exercise.visuals[0]?.url ?? null,
              }}
            />
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_360px]">
        <section className="space-y-6">
          <section className="retro-panel overflow-hidden">
            <div className="border-b-[3px] border-[var(--line)] px-5 py-4">
              <p className="scan-text text-[11px]">Visual Deck</p>
              <h2 className="pixel-heading mt-3 text-[13px] sm:text-[14px]">Exercise Visuals</h2>
            </div>
            <div className="grid gap-4 px-5 py-5 md:grid-cols-2">
              {exercise.visuals.length > 0 ? (
                exercise.visuals.map((visual) => (
                  <div
                    key={visual.id}
                    className="overflow-hidden border-[3px] border-[var(--line)] bg-[var(--hud-bg-soft)]"
                  >
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={visual.url}
                        alt={visual.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="retro-chip px-4 py-4 text-sm text-[var(--muted)]">
                  No visuals were included for this move in the source dataset.
                </div>
              )}
            </div>
          </section>

          <section className="retro-panel overflow-hidden">
            <div className="border-b-[3px] border-[var(--line)] px-5 py-4">
              <p className="scan-text text-[11px]">Step Guide</p>
              <h2 className="pixel-heading mt-3 text-[13px] sm:text-[14px]">Instructions</h2>
            </div>
            <ol className="space-y-4 px-5 py-5">
              {exercise.instructions.map((instruction, index) => (
                <li
                  key={`${exercise.id}-instruction-${index}`}
                  className="retro-chip flex gap-4 px-4 py-4"
                >
                  <span className="pixel-heading text-[11px] text-[var(--accent)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-base leading-7 text-[var(--ink)]">{instruction}</span>
                </li>
              ))}
            </ol>
          </section>
        </section>

        <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
          <section className="retro-panel overflow-hidden">
            <div className="border-b-[3px] border-[var(--line)] px-5 py-4">
              <p className="scan-text text-[11px]">Loadout Data</p>
              <h2 className="pixel-heading mt-3 text-[13px] sm:text-[14px]">Exercise Specs</h2>
            </div>
            <div className="grid gap-4 px-5 py-5">
              <DetailRow
                label="Primary Muscles"
                value={exercise.primaryMuscles.map(formatDisplayLabel).join(", ")}
              />
              <DetailRow
                label="Secondary Muscles"
                value={
                  exercise.secondaryMuscles.length > 0
                    ? exercise.secondaryMuscles.map(formatDisplayLabel).join(", ")
                    : "None listed"
                }
              />
              <DetailRow label="Equipment" value={formatDisplayLabel(exercise.equipment)} />
              <DetailRow label="Category" value={formatDisplayLabel(exercise.category)} />
              <DetailRow label="Force" value={formatDisplayLabel(exercise.force)} />
              <DetailRow label="Mechanic" value={formatDisplayLabel(exercise.mechanic)} />
              <DetailRow label="Level" value={formatDisplayLabel(exercise.level)} />
            </div>
          </section>

          <section className="retro-panel px-5 py-5">
            <p className="scan-text text-[11px]">Form Guidance</p>
            <h2 className="pixel-heading mt-3 text-[13px] sm:text-[14px]">Coach Tip Slot</h2>
            <p className="mt-4 text-sm text-[var(--muted)]">
              This app currently treats exercise form as written instructions plus source visuals.
              The data model already includes a manual form tip field for future coaching cues.
            </p>
          </section>

          <WorkoutLoadoutPanel />
        </aside>
      </div>
    </main>
  );
}

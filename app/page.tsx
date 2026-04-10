import Link from "next/link";
import { ExerciseCard } from "@/components/exercise-card";
import { ExerciseFilters as ExerciseFiltersPanel } from "@/components/exercise-filters";
import { WorkoutLoadoutPanel } from "@/components/workout-loadout-panel";
import {
  filterExercises,
  getAllExercises,
  getCatalogStats,
  getCategoryBreakdown,
  getExerciseFilterOptions,
  parseExerciseFilters,
} from "@/lib/exercises";

type HomePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function Home({ searchParams }: HomePageProps) {
  const filters = parseExerciseFilters(await searchParams);
  const allExercises = getAllExercises();
  const filteredExercises = filterExercises(filters);
  const visibleExercises = filteredExercises.slice(0, filters.limit);
  const stats = getCatalogStats(allExercises);
  const visibleBreakdown = getCategoryBreakdown(filteredExercises).slice(0, 5);
  const options = getExerciseFilterOptions();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="retro-panel overflow-hidden">
        <div className="grid gap-6 px-5 py-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
          <div>
            <p className="scan-text text-[11px]">Gymverse HUD</p>
            <h1 className="pixel-heading mt-4 text-[17px] sm:text-[22px]">
              Retro Workout Missions Built On A Free Exercise Library
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-[var(--muted)]">
              The exercise library is synced from the Yuhonas Free Exercise DB, normalized
              into our own internal data layer, and surfaced through a game-inspired workout UI.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#exercise-grid"
                className="retro-button inline-flex items-center justify-center px-5 py-4 text-[11px] uppercase tracking-[0.22em]"
              >
                Browse Library
              </a>
              <Link
                href="/api/exercises"
                className="retro-button secondary inline-flex items-center justify-center px-5 py-4 text-[11px] uppercase tracking-[0.22em]"
              >
                Open API Route
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <article className="retro-chip px-4 py-4">
              <p className="scan-text text-[10px]">Exercises</p>
              <strong className="mt-2 block text-4xl leading-none">{stats.totalExercises}</strong>
              <p className="mt-2 text-sm text-[var(--muted)]">Full normalized library ready.</p>
            </article>
            <article className="retro-chip px-4 py-4">
              <p className="scan-text text-[10px]">Muscles</p>
              <strong className="mt-2 block text-4xl leading-none">{stats.muscleGroups}</strong>
              <p className="mt-2 text-sm text-[var(--muted)]">Primary and secondary mapping.</p>
            </article>
            <article className="retro-chip px-4 py-4">
              <p className="scan-text text-[10px]">Visuals</p>
              <strong className="mt-2 block text-4xl leading-none">{stats.visualsReady}</strong>
              <p className="mt-2 text-sm text-[var(--muted)]">Visual links available from source.</p>
            </article>
            <article className="retro-chip px-4 py-4">
              <p className="scan-text text-[10px]">Gear Types</p>
              <strong className="mt-2 block text-4xl leading-none">{stats.gearOptions}</strong>
              <p className="mt-2 text-sm text-[var(--muted)]">Equipment data normalized for filters.</p>
            </article>
          </div>
        </div>
      </header>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-6">
          <ExerciseFiltersPanel
            selected={filters}
            muscles={options.muscles}
            categories={options.categories}
            equipment={options.equipment}
            totalCount={filteredExercises.length}
          />

          <section id="exercise-grid" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="scan-text text-[11px]">Match Feed</p>
                <h2 className="pixel-heading mt-3 text-[14px] sm:text-[16px]">
                  Exercise Drops
                </h2>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Showing {visibleExercises.length} of {filteredExercises.length} matched exercises.
                </p>
              </div>
              {filteredExercises.length > visibleExercises.length ? (
                <div className="retro-chip px-4 py-3 text-sm text-[var(--muted)]">
                  Tighten filters or call <code>/api/exercises?limit=60</code> for a wider pull.
                </div>
              ) : null}
            </div>

            {visibleExercises.length === 0 ? (
              <div className="retro-panel px-6 py-8">
                <p className="pixel-heading text-[13px] text-[var(--accent-2)]">No Matches</p>
                <p className="mt-4 text-base text-[var(--muted)]">
                  Try a broader search term, clear one of the filters, or browse the full API feed.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {visibleExercises.map((exercise) => (
                  <ExerciseCard key={exercise.id} exercise={exercise} />
                ))}
              </div>
            )}
          </section>
        </section>

        <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
          <section className="retro-panel overflow-hidden">
            <div className="border-b-[3px] border-[var(--line)] px-5 py-4">
              <p className="scan-text text-[11px]">Category Meter</p>
              <h2 className="pixel-heading mt-3 text-[13px] sm:text-[14px]">Library Spread</h2>
            </div>
            <div className="space-y-4 px-5 py-5">
              {visibleBreakdown.length > 0 ? (
                visibleBreakdown.map((entry) => (
                  <div key={entry.key} className="space-y-2">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span>{entry.label}</span>
                      <span className="text-[var(--muted)]">{entry.count}</span>
                    </div>
                    <div className="h-3 border-[2px] border-[var(--line)] bg-[#091120]">
                      <div
                        className="h-full bg-[linear-gradient(90deg,#f75d31_0%,#ffd447_100%)]"
                        style={{
                          width: `${(entry.count / Math.max(visibleBreakdown[0]?.count ?? 1, 1)) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="retro-chip px-4 py-4 text-sm text-[var(--muted)]">
                  No category spread is available until the current filter set returns results.
                </div>
              )}

              <div className="retro-chip px-4 py-4 text-sm text-[var(--muted)]">
                Use <code>?muscle={filters.muscle || "chest"}</code> or category and equipment
                filters to tune the mission board.
              </div>
            </div>
          </section>

          <WorkoutLoadoutPanel />

          <section className="retro-panel px-5 py-5">
            <p className="scan-text text-[11px]">Data Route</p>
            <h2 className="pixel-heading mt-3 text-[13px] sm:text-[14px]">Internal API Ready</h2>
            <ul className="mt-4 space-y-3 text-sm text-[var(--muted)]">
              <li>
                <Link href="/api/exercises" className="text-[var(--accent-2)] underline">
                  /api/exercises
                </Link>
              </li>
              <li>
                <code>/api/exercises?muscle=chest</code>
              </li>
              <li>
                <code>/api/exercises/{allExercises[0]?.id ?? "exercise-id"}</code>
              </li>
            </ul>
            <p className="mt-4 text-sm text-[var(--muted)]">
              Search, filters, and detail pages all read from the same normalized data structure.
            </p>
          </section>
        </aside>
      </div>

      <footer className="mt-10 border-t-[3px] border-[var(--line)] px-1 py-6 text-sm text-[var(--muted)]">
        Exercise content sourced from the Yuhonas Free Exercise DB and normalized into Gymverse for
        internal search, filters, visuals, and detail pages.
      </footer>
    </main>
  );
}

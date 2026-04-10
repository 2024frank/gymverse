"use client";

import { formatDisplayLabel } from "@/lib/exercises";
import { useWorkoutLoadout } from "@/components/workout-loadout-provider";

export function WorkoutLoadoutPanel() {
  const { items, hydrated, removeExercise, clearLoadout } = useWorkoutLoadout();

  return (
    <section className="retro-panel overflow-hidden">
      <div className="border-b-[3px] border-[var(--line)] px-5 py-4">
        <p className="scan-text text-[11px]">Mission Loadout</p>
        <div className="mt-3 flex items-center justify-between gap-4">
          <div>
            <h2 className="pixel-heading text-[13px] sm:text-[14px]">Current Workout</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Stack your next session like a loadout and keep the plan ready to run.
            </p>
          </div>
          <div className="retro-chip min-w-18 px-3 py-2 text-center">
            <span className="block text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
              Slots
            </span>
            <strong className="text-2xl leading-none">{hydrated ? items.length : "--"}</strong>
          </div>
        </div>
      </div>

      <div className="space-y-4 px-5 py-5">
        {!hydrated ? (
          <div className="retro-chip px-4 py-3 text-sm text-[var(--muted)]">
            Booting workout memory...
          </div>
        ) : items.length === 0 ? (
          <div className="retro-chip px-4 py-4 text-sm text-[var(--muted)]">
            Your loadout is empty. Add exercises from any card or detail page to build the next mission.
          </div>
        ) : (
          <>
            <ul className="space-y-3">
              {items.map((item, index) => (
                <li
                  key={item.id}
                  className="retro-chip flex items-center justify-between gap-3 px-3 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="pixel-heading text-[10px] text-[var(--accent-2)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <p className="truncate text-base font-semibold">{item.name}</p>
                        <p className="text-sm text-[var(--muted)]">
                          {formatDisplayLabel(item.primaryMuscles[0])}
                          {item.equipment ? ` • ${formatDisplayLabel(item.equipment)}` : ""}
                        </p>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeExercise(item.id)}
                    className="retro-button secondary px-3 py-2 text-[11px] uppercase tracking-[0.18em]"
                  >
                    Drop
                  </button>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={clearLoadout}
              className="retro-button alert w-full px-4 py-3 text-xs uppercase tracking-[0.2em]"
            >
              Clear Loadout
            </button>
          </>
        )}
      </div>
    </section>
  );
}

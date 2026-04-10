"use client";

import { useDeferredValue, useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { formatDisplayLabel, type ExerciseFilters } from "@/lib/exercises";

type ExerciseFiltersProps = {
  selected: ExerciseFilters;
  muscles: string[];
  categories: string[];
  equipment: string[];
  totalCount: number;
};

export function ExerciseFilters({
  selected,
  muscles,
  categories,
  equipment,
  totalCount,
}: ExerciseFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(selected.query);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    setQuery(selected.query);
  }, [selected.query]);

  useEffect(() => {
    if (deferredQuery === selected.query) {
      return;
    }

    commitFilters({ q: deferredQuery });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deferredQuery, selected.query]);

  function commitFilters(changes: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(changes)) {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    startTransition(() => {
      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    });
  }

  return (
    <section className="retro-panel overflow-hidden">
      <div className="border-b-[3px] border-[var(--line)] px-5 py-4">
        <p className="scan-text text-[11px]">Exercise Radar</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="pixel-heading text-[13px] sm:text-[14px]">Search The Library</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Filter the synced Yuhonas catalog by muscle, gear, category, or name.
            </p>
          </div>
          <div className="retro-chip px-4 py-3">
            <span className="block text-xs uppercase tracking-[0.22em] text-[var(--muted)]">
              Matches
            </span>
            <strong className="text-2xl leading-none">{totalCount}</strong>
          </div>
        </div>
      </div>

      <div className="grid gap-4 px-5 py-5 md:grid-cols-2 xl:grid-cols-4">
        <label className="space-y-2">
          <span className="scan-text text-[10px]">Search</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Deadlift, chest, mobility..."
            className="retro-input px-4 py-3 text-base"
          />
        </label>

        <label className="space-y-2">
          <span className="scan-text text-[10px]">Muscle</span>
          <select
            value={selected.muscle}
            onChange={(event) => commitFilters({ muscle: event.target.value })}
            className="retro-select px-4 py-3 text-base"
          >
            <option value="">All muscles</option>
            {muscles.map((muscle) => (
              <option key={muscle} value={muscle}>
                {formatDisplayLabel(muscle)}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="scan-text text-[10px]">Category</span>
          <select
            value={selected.category}
            onChange={(event) => commitFilters({ category: event.target.value })}
            className="retro-select px-4 py-3 text-base"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {formatDisplayLabel(category)}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="scan-text text-[10px]">Equipment</span>
          <select
            value={selected.equipment}
            onChange={(event) => commitFilters({ equipment: event.target.value })}
            className="retro-select px-4 py-3 text-base"
          >
            <option value="">All equipment</option>
            {equipment.map((gear) => (
              <option key={gear} value={gear}>
                {formatDisplayLabel(gear)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t-[3px] border-[var(--line)] px-5 py-4">
        <p className="text-sm text-[var(--muted)]">
          {isPending ? "Refreshing the board..." : "Filters update the board and API routes together."}
        </p>
        <button
          type="button"
          onClick={() => {
            setQuery("");
            startTransition(() => {
              router.replace(pathname, { scroll: false });
            });
          }}
          className="retro-button secondary px-4 py-3 text-[11px] uppercase tracking-[0.22em]"
        >
          Reset Filters
        </button>
      </div>
    </section>
  );
}

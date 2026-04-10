"use client";

import { useWorkoutLoadout, type LoadoutExercise } from "@/components/workout-loadout-provider";

type AddToLoadoutButtonProps = {
  exercise: LoadoutExercise;
  compact?: boolean;
};

export function AddToLoadoutButton({
  exercise,
  compact = false,
}: AddToLoadoutButtonProps) {
  const { addExercise, hasExercise, hydrated } = useWorkoutLoadout();
  const equipped = hydrated && hasExercise(exercise.id);

  return (
    <button
      type="button"
      onClick={() => addExercise(exercise)}
      disabled={equipped}
      className={[
        "retro-button inline-flex items-center justify-center uppercase tracking-[0.24em]",
        compact ? "px-3 py-2 text-[11px]" : "px-4 py-3 text-xs",
        equipped ? "cursor-default border-[var(--success)] bg-[#123b31] text-[var(--success)]" : "",
      ].join(" ")}
    >
      {equipped ? "Equipped" : "Add To Loadout"}
    </button>
  );
}

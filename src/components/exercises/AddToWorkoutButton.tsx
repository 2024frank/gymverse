'use client';

import { useState, useEffect } from 'react';
import { Plus, Check, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Modal from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import type { Exercise, Workout } from '@/types';

interface Props { exercise: Exercise; }

export default function AddToWorkoutButton({ exercise }: Props) {
  const { toast } = useToast();
  const [open,     setOpen]     = useState(false);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading,  setLoading]  = useState(false);
  const [added,    setAdded]    = useState<string[]>([]);

  async function loadWorkouts() {
    setLoading(true);
    const res  = await fetch('/api/workouts');
    const data = await res.json();
    setWorkouts(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  // Pre-mark workouts that already contain this exercise
  useEffect(() => {
    if (!open) return;
    // checked inside workouts after load
  }, [open]);

  async function addToWorkout(workout: Workout) {
    const alreadyIn = workout.exercises.some((e) => e.exerciseId === exercise.id);
    if (alreadyIn) return;

    const updatedExercises = [
      ...workout.exercises,
      {
        exerciseId:   exercise.id,
        exerciseName: exercise.name,
        order:        workout.exercises.length,
        targetSets:   3,
        targetReps:   '8-12',
      },
    ];

    await fetch(`/api/workouts/${workout.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name:        workout.name,
        description: workout.description,
        exercises:   updatedExercises,
      }),
    });

    setAdded((prev) => [...prev, workout.id]);
    toast(`Added to "${workout.name}"`, 'success');
  }

  return (
    <>
      <button
        onClick={() => { setOpen(true); loadWorkouts(); }}
        className="btn-green btn-lg w-full"
      >
        <Plus className="w-4 h-4" />
        Add to Workout
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Add to Workout" size="sm">
        <div className="space-y-3">
          <p className="text-xs text-pixel-gray font-mono capitalize">
            <span className="text-pixel-white">{exercise.name}</span>
          </p>

          {loading ? (
            <div className="text-center py-4 text-pixel-gray text-sm font-mono">Loading…</div>
          ) : workouts.length === 0 ? (
            <div className="text-center py-4 space-y-3">
              <p className="text-pixel-gray text-sm font-mono">No workouts yet.</p>
              <Link
                href="/workouts/new"
                className="btn-green btn-sm inline-flex gap-1"
                onClick={() => setOpen(false)}
              >
                <Plus className="w-3 h-3" /> Create Workout
              </Link>
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {workouts.map((w) => {
                const already = added.includes(w.id) || w.exercises.some((e) => e.exerciseId === exercise.id);
                return (
                  <button
                    key={w.id}
                    onClick={() => addToWorkout(w)}
                    disabled={already}
                    className="w-full flex items-center justify-between p-3 border-2 border-pixel-border
                               hover:border-pixel-green hover:bg-pixel-green/5 transition-all text-left
                               disabled:opacity-50 disabled:cursor-default disabled:hover:border-pixel-border disabled:hover:bg-transparent"
                  >
                    <span className="font-mono text-sm text-pixel-white">{w.name}</span>
                    {already
                      ? <Check      className="w-4 h-4 text-pixel-green" />
                      : <ChevronRight className="w-4 h-4 text-pixel-gray" />
                    }
                  </button>
                );
              })}
            </div>
          )}

          <div className="pt-2 border-t border-pixel-border">
            <Link
              href="/workouts/new"
              className="btn-ghost btn-sm w-full justify-center"
              onClick={() => setOpen(false)}
            >
              <Plus className="w-3 h-3" /> New Workout
            </Link>
          </div>
        </div>
      </Modal>
    </>
  );
}

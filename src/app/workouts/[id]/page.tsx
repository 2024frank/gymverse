'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Play, Edit2, Trash2, Loader2,
  Dumbbell, Layers, Trophy, Clock
} from 'lucide-react';
import MuscleTag from '@/components/exercises/MuscleTag';
import { formatRelative, formatDuration } from '@/lib/utils';
import type { Workout, WorkoutSession } from '@/types';

export default function WorkoutDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [workout,  setWorkout]  = useState<Workout | null>(null);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`/api/workouts/${params.id}`).then((r) => r.json()),
      fetch(`/api/workouts/${params.id}/sessions`).then((r) => r.json()),
    ]).then(([w, s]) => {
      setWorkout(w);
      setSessions(Array.isArray(s) ? s : []);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [params.id]);

  async function deleteWorkout() {
    if (!confirm('Delete this loadout? This cannot be undone.')) return;
    setDeleting(true);
    await fetch(`/api/workouts/${params.id}`, { method: 'DELETE' });
    router.push('/workouts');
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-pixel-gray">
      <Loader2 className="w-6 h-6 animate-spin mr-2" />
      <span className="font-mono text-sm">Loading...</span>
    </div>
  );

  if (!workout) return (
    <div className="text-center py-20">
      <p className="font-pixel text-xs text-pixel-gray">LOADOUT NOT FOUND</p>
      <Link href="/workouts" className="btn-ghost btn-sm mt-4 inline-flex">← Back</Link>
    </div>
  );

  const completedSessions = sessions.filter((s) => s.completedAt);
  const lastSession = completedSessions[0];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back */}
      <Link href="/workouts" className="inline-flex items-center gap-2 text-xs text-pixel-gray hover:text-pixel-white font-mono uppercase tracking-widest transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Loadouts
      </Link>

      {/* Header card */}
      <div className="pixel-card p-5 space-y-4">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <h1 className="font-mono font-bold text-2xl text-pixel-white">{workout.name}</h1>
            {workout.description && (
              <p className="text-pixel-gray text-sm mt-1">{workout.description}</p>
            )}
          </div>
          <div className="flex gap-2 shrink-0">
            <Link href={`/workouts/${workout.id}/edit`} className="btn-ghost btn-sm">
              <Edit2 className="w-3.5 h-3.5" />
            </Link>
            <button onClick={deleteWorkout} disabled={deleting} className="btn-red btn-sm">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Exercises', value: workout.exercises.length, icon: <Dumbbell className="w-4 h-4" />, color: 'text-pixel-cyan' },
            { label: 'Sets',      value: workout.exercises.reduce((s, e) => s + e.targetSets, 0), icon: <Layers className="w-4 h-4" />, color: 'text-pixel-orange' },
            { label: 'Sessions',  value: completedSessions.length, icon: <Trophy className="w-4 h-4" />, color: 'text-pixel-yellow' },
          ].map(({ label, value, icon, color }) => (
            <div key={label} className="bg-pixel-dark border border-pixel-border p-3 text-center">
              <div className={`flex justify-center mb-1 ${color}`}>{icon}</div>
              <div className="font-pixel text-lg text-pixel-white">{value}</div>
              <div className="text-[10px] text-pixel-gray font-mono uppercase tracking-widest">{label}</div>
            </div>
          ))}
        </div>

        {/* Start button */}
        <Link
          href={`/workouts/${workout.id}/session`}
          className="btn-green btn-lg w-full justify-center"
        >
          <Play className="w-4 h-4 fill-current" />
          Start Session
        </Link>
      </div>

      {/* Exercise list */}
      <div className="pixel-card p-4 space-y-3">
        <div className="section-header mb-0">
          <Dumbbell className="w-4 h-4 text-pixel-orange" />
          <h2 className="font-pixel text-[10px] text-pixel-white">Exercises</h2>
          <div className="section-header-line" />
        </div>

        <div className="space-y-2">
          {workout.exercises.map((ex, idx) => (
            <div key={ex.id} className="flex items-center gap-3 p-3 border border-pixel-border bg-pixel-dark">
              <span className="font-pixel text-[8px] text-pixel-gray w-5 text-center">{idx + 1}</span>
              <div className="flex-1 min-w-0">
                <Link
                  href={`/exercises/${ex.exerciseId}`}
                  className="font-mono text-sm text-pixel-white hover:text-pixel-green transition-colors truncate block"
                >
                  {ex.exerciseName}
                </Link>
              </div>
              <div className="flex items-center gap-3 text-xs text-pixel-gray font-mono shrink-0">
                <span className="text-pixel-cyan font-bold">{ex.targetSets}×{ex.targetReps}</span>
                {ex.targetWeight && <span>{ex.targetWeight}kg</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Session history */}
      {sessions.length > 0 && (
        <div className="pixel-card p-4 space-y-3">
          <div className="section-header mb-0">
            <Clock className="w-4 h-4 text-pixel-purple" />
            <h2 className="font-pixel text-[10px] text-pixel-white">Session History</h2>
            <div className="section-header-line" />
          </div>

          <div className="space-y-2">
            {sessions.slice(0, 5).map((s) => {
              const completedSets = s.sets?.filter((st) => st.completed).length ?? 0;
              const totalSets     = s.sets?.length ?? 0;
              return (
                <div key={s.id} className="flex items-center justify-between p-3 border border-pixel-border bg-pixel-dark">
                  <div>
                    <div className="text-sm font-mono text-pixel-white">
                      {formatRelative(s.startedAt)}
                    </div>
                    <div className="text-xs text-pixel-gray font-mono mt-0.5">
                      {completedSets}/{totalSets} sets completed
                    </div>
                  </div>
                  <div className="text-right">
                    {s.completedAt ? (
                      <span className="badge-green text-[9px]">Complete</span>
                    ) : (
                      <span className="badge-yellow text-[9px]">Abandoned</span>
                    )}
                    {s.duration && (
                      <div className="text-xs text-pixel-gray font-mono mt-1">
                        {formatDuration(s.duration)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

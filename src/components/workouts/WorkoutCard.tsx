'use client';

import Link from 'next/link';
import { Play, ChevronRight, Dumbbell, Layers } from 'lucide-react';
import { cn, formatRelative } from '@/lib/utils';
import type { Workout } from '@/types';

interface WorkoutCardProps {
  workout: Workout & { _count?: { sessions: number } };
  onDelete?: (id: string) => void;
}

export default function WorkoutCard({ workout }: WorkoutCardProps) {
  const sessionCount = workout._count?.sessions ?? 0;

  return (
    <div className="pixel-card group p-4 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-mono font-bold text-base text-pixel-white group-hover:text-pixel-green transition-colors truncate">
            {workout.name}
          </h3>
          {workout.description && (
            <p className="text-xs text-pixel-gray mt-0.5 line-clamp-1">{workout.description}</p>
          )}
        </div>
        {sessionCount > 0 && (
          <span className="badge-green text-[9px] shrink-0">
            {sessionCount}× done
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs text-pixel-gray font-mono">
        <span className="flex items-center gap-1">
          <Dumbbell className="w-3 h-3" />
          {workout.exercises.length} exercises
        </span>
        <span className="flex items-center gap-1">
          <Layers className="w-3 h-3" />
          {workout.exercises.reduce((s, e) => s + e.targetSets, 0)} sets
        </span>
        <span className="text-pixel-muted ml-auto">
          {formatRelative(workout.updatedAt)}
        </span>
      </div>

      {/* Exercise preview chips */}
      {workout.exercises.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {workout.exercises.slice(0, 3).map((ex) => (
            <span
              key={ex.id}
              className="text-[10px] font-mono text-pixel-gray border border-pixel-border px-2 py-0.5 truncate max-w-[140px]"
            >
              {ex.exerciseName}
            </span>
          ))}
          {workout.exercises.length > 3 && (
            <span className="text-[10px] font-mono text-pixel-gray border border-pixel-border px-2 py-0.5">
              +{workout.exercises.length - 3} more
            </span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-1">
        <Link
          href={`/workouts/${workout.id}/session`}
          className="btn-green btn-sm flex items-center gap-1.5 flex-1 justify-center"
        >
          <Play className="w-3 h-3 fill-current" />
          Start
        </Link>
        <Link
          href={`/workouts/${workout.id}`}
          className="btn-ghost btn-sm flex items-center gap-1"
        >
          Details
          <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { Plus, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import MuscleTag from './MuscleTag';
import type { Exercise } from '@/types';

interface ExerciseCardProps {
  exercise:  Exercise;
  onAdd?:    (exercise: Exercise) => void;
  compact?:  boolean;
  selected?: boolean;
}

export default function ExerciseCard({ exercise, onAdd, compact = false, selected = false }: ExerciseCardProps) {
  return (
    <div
      className={cn(
        'pixel-card group relative flex flex-col overflow-hidden',
        selected && 'pixel-card-active border-pixel-cyan',
      )}
    >
      {/* GIF thumbnail */}
      {!compact && (
        <div className="relative h-44 bg-pixel-dark border-b-2 border-pixel-border overflow-hidden flex items-center justify-center">
          {exercise.gifUrl ? (
            /* Using <img> for GIF animation — Next/Image strips animation */
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={exercise.gifUrl}
              alt={exercise.name}
              className="h-full w-full object-cover object-center opacity-80 group-hover:opacity-100 transition-opacity duration-200"
              loading="lazy"
            />
          ) : (
            <div className="text-pixel-muted text-4xl">💪</div>
          )}

          {/* Body-part badge */}
          <div className="absolute top-2 left-2">
            <span className="text-[9px] font-pixel border border-pixel-cyan/60 text-pixel-cyan bg-pixel-black/80 px-1.5 py-0.5 capitalize">
              {exercise.bodyPart}
            </span>
          </div>

          {/* Equipment badge */}
          {exercise.equipment && exercise.equipment !== 'body weight' && (
            <div className="absolute top-2 right-2">
              <span className="text-[9px] font-mono border border-pixel-border text-pixel-gray bg-pixel-black/80 px-1.5 py-0.5 capitalize">
                {exercise.equipment}
              </span>
            </div>
          )}

          {/* Animated indicator */}
          <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-[9px] font-pixel text-pixel-green bg-pixel-black/80 px-1 py-0.5 border border-pixel-green/40">
              GIF
            </span>
          </div>
        </div>
      )}

      <div className="p-3 flex flex-col gap-2 flex-1">
        {/* Name */}
        <h3 className="font-mono font-bold text-sm text-pixel-white leading-snug group-hover:text-pixel-green transition-colors duration-150 line-clamp-2 capitalize">
          {exercise.name}
        </h3>

        {/* Primary + secondary muscles */}
        <div className="flex flex-wrap gap-1 mt-auto">
          {exercise.primaryMuscles.slice(0, 2).map((m) => (
            <MuscleTag key={m} muscle={m} primary />
          ))}
          {exercise.secondaryMuscles.slice(0, 1).map((m) => (
            <MuscleTag key={m} muscle={m} />
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-2">
          <Link
            href={`/exercises/${exercise.id}`}
            className="flex-1 btn-ghost btn-sm flex items-center justify-center gap-1"
          >
            View
            <ChevronRight className="w-3 h-3" />
          </Link>

          {onAdd && (
            <button
              onClick={(e) => { e.preventDefault(); onAdd(exercise); }}
              className={cn('btn-sm flex items-center gap-1', selected ? 'btn-cyan' : 'btn-green')}
              title={selected ? 'Added' : 'Add to workout'}
            >
              <Plus className="w-3 h-3" />
              {selected ? 'Added' : 'Add'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

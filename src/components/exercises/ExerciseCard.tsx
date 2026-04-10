'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Plus, ChevronRight } from 'lucide-react';
import { cn, categoryIcon, levelColor } from '@/lib/utils';
import MuscleTag from './MuscleTag';
import type { Exercise } from '@/types';

interface ExerciseCardProps {
  exercise: Exercise;
  onAdd?: (exercise: Exercise) => void;
  compact?: boolean;
  selected?: boolean;
}

export default function ExerciseCard({ exercise, onAdd, compact = false, selected = false }: ExerciseCardProps) {
  const thumb = exercise.images[0];
  const lvlColor = levelColor(exercise.level);

  return (
    <div
      className={cn(
        'pixel-card group relative flex flex-col overflow-hidden',
        selected && 'pixel-card-active border-pixel-cyan',
      )}
    >
      {/* Thumbnail */}
      {!compact && thumb && (
        <div className="relative h-40 bg-pixel-dark border-b-2 border-pixel-border overflow-hidden">
          <Image
            src={thumb}
            alt={exercise.name}
            fill
            className="object-cover object-top opacity-80 group-hover:opacity-100 transition-opacity duration-200"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized
          />
          {/* Level badge overlay */}
          <div className="absolute top-2 right-2">
            <span className={cn(
              'text-[9px] font-pixel px-1.5 py-0.5 border',
              lvlColor === 'pixel-green'  && 'border-pixel-green  text-pixel-green  bg-pixel-black/80',
              lvlColor === 'pixel-yellow' && 'border-pixel-yellow text-pixel-yellow bg-pixel-black/80',
              lvlColor === 'pixel-red'    && 'border-pixel-red    text-pixel-red    bg-pixel-black/80',
            )}>
              {exercise.level}
            </span>
          </div>
          {/* Category icon */}
          <div className="absolute top-2 left-2 text-lg leading-none">
            {categoryIcon(exercise.category)}
          </div>
        </div>
      )}

      <div className="p-3 flex flex-col gap-2 flex-1">
        {/* Name */}
        <h3 className="font-mono font-bold text-sm text-pixel-white leading-snug group-hover:text-pixel-green transition-colors duration-150 line-clamp-2">
          {exercise.name}
        </h3>

        {/* Equipment + category */}
        <div className="flex items-center gap-2 text-xs text-pixel-gray font-mono">
          {exercise.equipment && (
            <span className="uppercase tracking-wider">{exercise.equipment}</span>
          )}
          {exercise.equipment && <span className="text-pixel-border">·</span>}
          <span className="uppercase tracking-wider">{exercise.category}</span>
        </div>

        {/* Primary muscles */}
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
              className={cn(
                'btn-sm flex items-center gap-1',
                selected ? 'btn-cyan' : 'btn-green',
              )}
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

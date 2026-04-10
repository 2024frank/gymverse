import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Dumbbell, Target, Layers, BookOpen,
  Play,
} from 'lucide-react';
import { getExerciseById } from '@/lib/exercises';
import MuscleTag from '@/components/exercises/MuscleTag';
import AddToWorkoutButton from '@/components/exercises/AddToWorkoutButton';
import type { Metadata } from 'next';

export async function generateMetadata(
  { params }: { params: { id: string } }
): Promise<Metadata> {
  const ex = await getExerciseById(params.id);
  if (!ex) return { title: 'Exercise Not Found' };
  return {
    title:       `${ex.name} — GYMVERSE`,
    description: ex.instructions[0] ?? '',
  };
}

export default async function ExerciseDetailPage({ params }: { params: { id: string } }) {
  const exercise = await getExerciseById(params.id);
  if (!exercise) notFound();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back */}
      <Link
        href="/exercises"
        className="inline-flex items-center gap-2 text-xs text-pixel-gray hover:text-pixel-white font-mono uppercase tracking-widest transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Exercise Library
      </Link>

      {/* Hero */}
      <div className="pixel-card overflow-hidden">
        <div className="grid md:grid-cols-2 gap-0">

          {/* ── GIF panel ──────────────────────────────────────────────── */}
          <div className="relative bg-pixel-dark border-b-2 md:border-b-0 md:border-r-2 border-pixel-border
                          flex items-center justify-center min-h-[280px] md:min-h-[360px] overflow-hidden group">
            {exercise.gifUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={exercise.gifUrl}
                  alt={`${exercise.name} animation`}
                  className="w-full h-full object-contain max-h-[360px]"
                />
                {/* Overlay label */}
                <div className="absolute bottom-3 left-3 flex items-center gap-1.5
                                bg-pixel-black/80 border border-pixel-green/40 px-2 py-1">
                  <Play className="w-3 h-3 text-pixel-green animate-pulse" />
                  <span className="text-[9px] font-pixel text-pixel-green tracking-widest">ANIMATED</span>
                </div>
              </>
            ) : (
              <Dumbbell className="w-16 h-16 text-pixel-muted" />
            )}
          </div>

          {/* ── Meta panel ─────────────────────────────────────────────── */}
          <div className="p-5 flex flex-col gap-4">
            {/* Body part chip */}
            <span className="self-start text-[9px] font-pixel border border-pixel-cyan text-pixel-cyan bg-pixel-cyan/5 px-2 py-1 capitalize">
              {exercise.bodyPart}
            </span>

            {/* Name */}
            <h1 className="font-mono font-bold text-2xl text-pixel-white leading-tight capitalize">
              {exercise.name}
            </h1>

            {/* Detail grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Equipment', value: exercise.equipment || 'None', icon: <Dumbbell className="w-3.5 h-3.5" /> },
                { label: 'Body Part', value: exercise.bodyPart,             icon: <Layers   className="w-3.5 h-3.5" /> },
                { label: 'Target',    value: exercise.primaryMuscles[0],    icon: <Target   className="w-3.5 h-3.5" /> },
                { label: 'Steps',     value: `${exercise.instructions.length} steps`, icon: <BookOpen className="w-3.5 h-3.5" /> },
              ].map(({ label, value, icon }) => (
                <div key={label} className="bg-pixel-dark border border-pixel-border p-2">
                  <div className="flex items-center gap-1 text-pixel-gray text-xs font-mono mb-0.5">
                    {icon} {label}
                  </div>
                  <div className="text-pixel-white text-sm font-mono font-bold capitalize">{value}</div>
                </div>
              ))}
            </div>

            {/* Muscles */}
            <div className="space-y-2">
              <div>
                <span className="text-xs text-pixel-gray font-mono uppercase tracking-widest block mb-1.5">
                  Primary
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {exercise.primaryMuscles.map((m) => <MuscleTag key={m} muscle={m} primary />)}
                </div>
              </div>
              {exercise.secondaryMuscles.length > 0 && (
                <div>
                  <span className="text-xs text-pixel-gray font-mono uppercase tracking-widest block mb-1.5">
                    Secondary
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {exercise.secondaryMuscles.map((m) => <MuscleTag key={m} muscle={m} />)}
                  </div>
                </div>
              )}
            </div>

            {/* CTA */}
            <div className="mt-auto pt-2">
              <AddToWorkoutButton exercise={exercise} />
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      {exercise.instructions.length > 0 && (
        <div className="pixel-card p-5 space-y-4">
          <div className="section-header mb-0">
            <BookOpen className="w-4 h-4 text-pixel-cyan" />
            <h2 className="font-pixel text-[10px] text-pixel-white tracking-widest">How To</h2>
            <div className="section-header-line" />
          </div>

          <ol className="space-y-3">
            {exercise.instructions.map((step, i) => (
              <li key={i} className="flex gap-4 group">
                <div className="shrink-0 w-7 h-7 border-2 border-pixel-cyan text-pixel-cyan font-pixel
                                text-[8px] flex items-center justify-center bg-pixel-cyan/5 group-hover:bg-pixel-cyan/15 transition-colors">
                  {i + 1}
                </div>
                <p className="text-pixel-light text-sm leading-relaxed font-mono pt-0.5">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

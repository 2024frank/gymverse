import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft, Dumbbell, Target, Layers, BookOpen,
  Plus, ChevronRight
} from 'lucide-react';
import { getExerciseById } from '@/lib/exercises';
import { categoryIcon, levelColor } from '@/lib/utils';
import MuscleTag from '@/components/exercises/MuscleTag';
import AddToWorkoutButton from '@/components/exercises/AddToWorkoutButton';
import type { Metadata } from 'next';

export async function generateMetadata(
  { params }: { params: { id: string } }
): Promise<Metadata> {
  const ex = await getExerciseById(params.id);
  if (!ex) return { title: 'Exercise Not Found' };
  return { title: `${ex.name} — GYMVERSE`, description: ex.instructions[0] };
}

export default async function ExerciseDetailPage({ params }: { params: { id: string } }) {
  const exercise = await getExerciseById(params.id);
  if (!exercise) notFound();

  const lvlColor = levelColor(exercise.level);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back */}
      <Link href="/exercises" className="inline-flex items-center gap-2 text-xs text-pixel-gray hover:text-pixel-white font-mono uppercase tracking-widest transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" />
        Exercise Library
      </Link>

      {/* Hero section */}
      <div className="pixel-card overflow-hidden">
        <div className="grid md:grid-cols-2 gap-0">
          {/* Images */}
          <div className="relative bg-pixel-dark border-b-2 md:border-b-0 md:border-r-2 border-pixel-border">
            {exercise.images.length > 0 ? (
              <div className="grid grid-cols-2 gap-px bg-pixel-border">
                {exercise.images.slice(0, 2).map((img, i) => (
                  <div key={i} className="relative aspect-square bg-pixel-dark">
                    <Image
                      src={img}
                      alt={`${exercise.name} step ${i + 1}`}
                      fill
                      className="object-cover object-top"
                      sizes="(max-width: 768px) 50vw, 25vw"
                      unoptimized
                      priority={i === 0}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="aspect-video flex items-center justify-center text-pixel-muted">
                <Dumbbell className="w-16 h-16 opacity-20" />
              </div>
            )}
          </div>

          {/* Meta */}
          <div className="p-5 flex flex-col gap-4">
            {/* Name + badges */}
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span className="text-xl">{categoryIcon(exercise.category)}</span>
                <span className={`text-[9px] font-pixel border px-2 py-0.5
                  ${lvlColor === 'pixel-green'  ? 'border-pixel-green  text-pixel-green'  : ''}
                  ${lvlColor === 'pixel-yellow' ? 'border-pixel-yellow text-pixel-yellow' : ''}
                  ${lvlColor === 'pixel-red'    ? 'border-pixel-red    text-pixel-red'    : ''}
                `}>
                  {exercise.level}
                </span>
              </div>
              <h1 className="font-mono font-bold text-xl text-pixel-white leading-tight">
                {exercise.name}
              </h1>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Category',  value: exercise.category,              icon: <Layers className="w-3.5 h-3.5" /> },
                { label: 'Equipment', value: exercise.equipment ?? 'None',   icon: <Dumbbell className="w-3.5 h-3.5" /> },
                { label: 'Force',     value: exercise.force    ?? 'N/A',     icon: <Target className="w-3.5 h-3.5" /> },
                { label: 'Mechanic',  value: exercise.mechanic ?? 'N/A',     icon: <BookOpen className="w-3.5 h-3.5" /> },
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
                <span className="text-xs text-pixel-gray font-mono uppercase tracking-widest block mb-1.5">Primary Muscles</span>
                <div className="flex flex-wrap gap-1.5">
                  {exercise.primaryMuscles.map((m) => (
                    <MuscleTag key={m} muscle={m} primary />
                  ))}
                </div>
              </div>
              {exercise.secondaryMuscles.length > 0 && (
                <div>
                  <span className="text-xs text-pixel-gray font-mono uppercase tracking-widest block mb-1.5">Secondary Muscles</span>
                  <div className="flex flex-wrap gap-1.5">
                    {exercise.secondaryMuscles.map((m) => (
                      <MuscleTag key={m} muscle={m} />
                    ))}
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
      <div className="pixel-card p-5 space-y-4">
        <div className="section-header mb-0">
          <BookOpen className="w-4 h-4 text-pixel-cyan" />
          <h2 className="font-pixel text-[10px] text-pixel-white tracking-widest">Instructions</h2>
          <div className="section-header-line" />
        </div>

        <ol className="space-y-3">
          {exercise.instructions.map((step, i) => (
            <li key={i} className="flex gap-4 group">
              <div className="shrink-0 w-7 h-7 border-2 border-pixel-cyan text-pixel-cyan font-pixel text-[8px]
                              flex items-center justify-center bg-pixel-cyan/5">
                {i + 1}
              </div>
              <p className="text-pixel-light text-sm leading-relaxed font-mono pt-0.5">{step}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Aliases */}
      {exercise.aliases.length > 0 && (
        <div className="pixel-card p-4">
          <span className="text-xs text-pixel-gray font-mono uppercase tracking-widest block mb-2">Also Known As</span>
          <div className="flex flex-wrap gap-2">
            {exercise.aliases.map((a) => (
              <span key={a} className="text-xs font-mono text-pixel-gray border border-pixel-border px-2 py-0.5">
                {a}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

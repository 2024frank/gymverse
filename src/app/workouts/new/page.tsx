'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Plus, Search, X, GripVertical, Save,
  Dumbbell, Loader2, ChevronUp, ChevronDown,
} from 'lucide-react';
import MuscleTag from '@/components/exercises/MuscleTag';
import type { Exercise } from '@/types';

interface SelectedExercise {
  exerciseId: string;
  exerciseName: string;
  order: number;
  targetSets: number;
  targetReps: string;
  targetWeight: number | null;
  notes: string | null;
}

export default function NewWorkoutPage() {
  const router = useRouter();

  const [name,        setName]        = useState('');
  const [description, setDescription] = useState('');
  const [selected,    setSelected]    = useState<SelectedExercise[]>([]);
  const [saving,      setSaving]      = useState(false);

  // Exercise picker
  const [search,    setSearch]    = useState('');
  const [results,   setResults]   = useState<Exercise[]>([]);
  const [searching, setSearching] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout>>();

  const doSearch = useCallback(async (q: string) => {
    if (!q) { setResults([]); return; }
    setSearching(true);
    const res = await fetch(`/api/exercises?search=${encodeURIComponent(q)}&limit=12`);
    const data = await res.json();
    setResults(data.exercises ?? []);
    setSearching(false);
  }, []);

  useEffect(() => {
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => doSearch(search), 300);
    return () => clearTimeout(debounce.current);
  }, [search, doSearch]);

  function addExercise(ex: Exercise) {
    if (selected.some((s) => s.exerciseId === ex.id)) return;
    setSelected((prev) => [
      ...prev,
      {
        exerciseId:   ex.id,
        exerciseName: ex.name,
        order:        prev.length,
        targetSets:   3,
        targetReps:   '8-12',
        targetWeight: null,
        notes:        null,
      },
    ]);
    setSearch('');
    setResults([]);
  }

  function removeExercise(idx: number) {
    setSelected((prev) => prev.filter((_, i) => i !== idx).map((e, i) => ({ ...e, order: i })));
  }

  function moveExercise(idx: number, dir: -1 | 1) {
    const next = [...selected];
    const swap = idx + dir;
    if (swap < 0 || swap >= next.length) return;
    [next[idx], next[swap]] = [next[swap], next[idx]];
    setSelected(next.map((e, i) => ({ ...e, order: i })));
  }

  function updateExercise(idx: number, patch: Partial<SelectedExercise>) {
    setSelected((prev) => prev.map((e, i) => i === idx ? { ...e, ...patch } : e));
  }

  async function save() {
    if (!name.trim() || selected.length === 0) return;
    setSaving(true);
    const res = await fetch('/api/workouts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), description: description.trim() || null, exercises: selected }),
    });
    const data = await res.json();
    router.push(`/workouts/${data.id}`);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back */}
      <Link href="/workouts" className="inline-flex items-center gap-2 text-xs text-pixel-gray hover:text-pixel-white font-mono uppercase tracking-widest transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Back
      </Link>

      {/* Header */}
      <div className="section-header mb-0">
        <Plus className="w-5 h-5 text-pixel-green" />
        <h1 className="font-pixel text-sm text-pixel-white tracking-widest">Build Loadout</h1>
        <div className="section-header-line" />
      </div>

      {/* Name + description */}
      <div className="pixel-card p-4 space-y-3">
        <div>
          <label className="text-xs text-pixel-gray font-mono uppercase tracking-widest block mb-1">
            Loadout Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Push Day, Full Body, Leg Destroyer..."
            className="pixel-input"
            maxLength={60}
          />
        </div>
        <div>
          <label className="text-xs text-pixel-gray font-mono uppercase tracking-widest block mb-1">
            Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional notes about this workout..."
            className="pixel-input resize-none h-20"
            maxLength={280}
          />
        </div>
      </div>

      {/* Exercise search */}
      <div className="pixel-card p-4 space-y-3">
        <h2 className="font-pixel text-[10px] text-pixel-cyan tracking-widest">Add Exercises</h2>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pixel-gray" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercises to add..."
            className="pixel-input pl-9"
          />
          {searching && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pixel-gray animate-spin" />
          )}
          {search && !searching && (
            <button
              onClick={() => { setSearch(''); setResults([]); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-pixel-gray hover:text-pixel-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results dropdown */}
        {results.length > 0 && (
          <div className="border-2 border-pixel-border bg-pixel-dark max-h-72 overflow-y-auto">
            {results.map((ex) => {
              const already = selected.some((s) => s.exerciseId === ex.id);
              return (
                <button
                  key={ex.id}
                  onClick={() => addExercise(ex)}
                  disabled={already}
                  className={`w-full flex items-center gap-3 p-3 text-left border-b border-pixel-border last:border-b-0
                    transition-colors ${already
                      ? 'opacity-40 cursor-default'
                      : 'hover:bg-pixel-green/5 hover:border-l-2 hover:border-l-pixel-green'
                    }`}
                >
                  {ex.gifUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <div className="w-10 h-10 shrink-0 border border-pixel-border overflow-hidden bg-pixel-dark flex items-center justify-center">
                      <img src={ex.gifUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-mono text-sm text-pixel-white truncate">{ex.name}</div>
                    <div className="flex gap-1 mt-0.5">
                      {ex.primaryMuscles.slice(0,2).map((m) => (
                        <MuscleTag key={m} muscle={m} primary className="text-[9px] py-0" />
                      ))}
                    </div>
                  </div>
                  {already
                    ? <span className="text-xs text-pixel-gray font-mono">Added</span>
                    : <Plus className="w-4 h-4 text-pixel-green shrink-0" />
                  }
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected exercises */}
      {selected.length > 0 && (
        <div className="pixel-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-pixel text-[10px] text-pixel-orange tracking-widest">
              Exercises ({selected.length})
            </h2>
            <span className="text-xs text-pixel-gray font-mono">
              {selected.reduce((s, e) => s + e.targetSets, 0)} total sets
            </span>
          </div>

          <div className="space-y-2">
            {selected.map((ex, idx) => (
              <div key={ex.exerciseId} className="border-2 border-pixel-border bg-pixel-dark p-3 space-y-2">
                {/* Row 1: order controls + name + remove */}
                <div className="flex items-center gap-2">
                  <div className="flex flex-col gap-0.5">
                    <button onClick={() => moveExercise(idx, -1)} disabled={idx === 0} className="p-0.5 text-pixel-gray hover:text-pixel-white disabled:opacity-30">
                      <ChevronUp className="w-3 h-3" />
                    </button>
                    <button onClick={() => moveExercise(idx, 1)} disabled={idx === selected.length - 1} className="p-0.5 text-pixel-gray hover:text-pixel-white disabled:opacity-30">
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                  <span className="w-5 text-center font-pixel text-[8px] text-pixel-gray">{idx + 1}</span>
                  <GripVertical className="w-4 h-4 text-pixel-muted" />
                  <span className="flex-1 font-mono text-sm text-pixel-white truncate">{ex.exerciseName}</span>
                  <button onClick={() => removeExercise(idx)} className="text-pixel-gray hover:text-pixel-red transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Row 2: sets / reps / weight */}
                <div className="grid grid-cols-3 gap-2 pl-8">
                  <div>
                    <label className="text-[9px] text-pixel-gray font-mono uppercase block mb-0.5">Sets</label>
                    <input
                      type="number"
                      min={1} max={20}
                      value={ex.targetSets}
                      onChange={(e) => updateExercise(idx, { targetSets: Number(e.target.value) })}
                      className="pixel-input text-center text-sm py-1"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-pixel-gray font-mono uppercase block mb-0.5">Reps</label>
                    <input
                      type="text"
                      value={ex.targetReps}
                      onChange={(e) => updateExercise(idx, { targetReps: e.target.value })}
                      placeholder="8-12"
                      className="pixel-input text-center text-sm py-1"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-pixel-gray font-mono uppercase block mb-0.5">Weight</label>
                    <input
                      type="number"
                      min={0}
                      value={ex.targetWeight ?? ''}
                      onChange={(e) => updateExercise(idx, { targetWeight: e.target.value ? Number(e.target.value) : null })}
                      placeholder="kg"
                      className="pixel-input text-center text-sm py-1"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Save */}
      <div className="flex gap-3 pb-4">
        <Link href="/workouts" className="btn-ghost flex-1 justify-center">
          Cancel
        </Link>
        <button
          onClick={save}
          disabled={!name.trim() || selected.length === 0 || saving}
          className="btn-green btn-lg flex-1 justify-center"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving...' : 'Save Loadout'}
        </button>
      </div>
    </div>
  );
}

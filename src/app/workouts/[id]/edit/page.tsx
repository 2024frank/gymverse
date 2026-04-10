'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Plus, Search, X, GripVertical, Save,
  Loader2, ChevronUp, ChevronDown,
} from 'lucide-react';
import MuscleTag from '@/components/exercises/MuscleTag';
import type { Exercise, Workout } from '@/types';

interface SelectedExercise {
  exerciseId: string; exerciseName: string; order: number;
  targetSets: number; targetReps: string; targetWeight: number | null; notes: string | null;
}

export default function EditWorkoutPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [name,        setName]        = useState('');
  const [description, setDescription] = useState('');
  const [selected,    setSelected]    = useState<SelectedExercise[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [saving,      setSaving]      = useState(false);

  const [search,    setSearch]    = useState('');
  const [results,   setResults]   = useState<Exercise[]>([]);
  const [searching, setSearching] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    fetch(`/api/workouts/${params.id}`)
      .then((r) => r.json())
      .then((w: Workout) => {
        setName(w.name);
        setDescription(w.description ?? '');
        setSelected(w.exercises.map((e) => ({
          exerciseId:   e.exerciseId,
          exerciseName: e.exerciseName,
          order:        e.order,
          targetSets:   e.targetSets,
          targetReps:   e.targetReps,
          targetWeight: e.targetWeight,
          notes:        e.notes,
        })));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [params.id]);

  const doSearch = useCallback(async (q: string) => {
    if (!q) { setResults([]); return; }
    setSearching(true);
    const res  = await fetch(`/api/exercises?search=${encodeURIComponent(q)}&limit=10`);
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
    setSelected((prev) => [...prev, {
      exerciseId: ex.id, exerciseName: ex.name, order: prev.length,
      targetSets: 3, targetReps: '8-12', targetWeight: null, notes: null,
    }]);
    setSearch(''); setResults([]);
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
    await fetch(`/api/workouts/${params.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), description: description.trim() || null, exercises: selected }),
    });
    router.push(`/workouts/${params.id}`);
  }

  if (loading) return (
    <div className="flex items-center justify-center h-48"><Loader2 className="w-6 h-6 animate-spin text-pixel-green" /></div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href={`/workouts/${params.id}`} className="inline-flex items-center gap-2 text-xs text-pixel-gray hover:text-pixel-white font-mono uppercase tracking-widest transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" /> Back
      </Link>

      <div className="section-header mb-0">
        <h1 className="font-pixel text-sm text-pixel-white tracking-widest">Edit Loadout</h1>
        <div className="section-header-line" />
      </div>

      <div className="pixel-card p-4 space-y-3">
        <div>
          <label className="text-xs text-pixel-gray font-mono uppercase tracking-widest block mb-1">Name *</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="pixel-input" maxLength={60} />
        </div>
        <div>
          <label className="text-xs text-pixel-gray font-mono uppercase tracking-widest block mb-1">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="pixel-input resize-none h-20" maxLength={280} />
        </div>
      </div>

      <div className="pixel-card p-4 space-y-3">
        <h2 className="font-pixel text-[10px] text-pixel-cyan tracking-widest">Add Exercises</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pixel-gray" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search exercises..." className="pixel-input pl-9" />
          {searching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pixel-gray animate-spin" />}
        </div>
        {results.length > 0 && (
          <div className="border-2 border-pixel-border bg-pixel-dark max-h-60 overflow-y-auto">
            {results.map((ex) => {
              const already = selected.some((s) => s.exerciseId === ex.id);
              return (
                <button key={ex.id} onClick={() => addExercise(ex)} disabled={already}
                  className={`w-full flex items-center gap-3 p-3 text-left border-b border-pixel-border last:border-b-0 transition-colors
                    ${already ? 'opacity-40 cursor-default' : 'hover:bg-pixel-green/5'}`}>
                  {ex.gifUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <div className="w-8 h-8 shrink-0 overflow-hidden bg-pixel-dark border border-pixel-border">
                      <img src={ex.gifUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
                    </div>
                  )}
                  <span className="flex-1 font-mono text-sm text-pixel-white truncate">{ex.name}</span>
                  {!already && <Plus className="w-4 h-4 text-pixel-green shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selected.length > 0 && (
        <div className="pixel-card p-4 space-y-3">
          <h2 className="font-pixel text-[10px] text-pixel-orange tracking-widest">Exercises ({selected.length})</h2>
          <div className="space-y-2">
            {selected.map((ex, idx) => (
              <div key={ex.exerciseId} className="border-2 border-pixel-border bg-pixel-dark p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex flex-col gap-0.5">
                    <button onClick={() => moveExercise(idx, -1)} disabled={idx === 0} className="p-0.5 text-pixel-gray hover:text-pixel-white disabled:opacity-30"><ChevronUp className="w-3 h-3" /></button>
                    <button onClick={() => moveExercise(idx, 1)} disabled={idx === selected.length - 1} className="p-0.5 text-pixel-gray hover:text-pixel-white disabled:opacity-30"><ChevronDown className="w-3 h-3" /></button>
                  </div>
                  <span className="w-5 text-center font-pixel text-[8px] text-pixel-gray">{idx + 1}</span>
                  <GripVertical className="w-4 h-4 text-pixel-muted" />
                  <span className="flex-1 font-mono text-sm text-pixel-white truncate">{ex.exerciseName}</span>
                  <button onClick={() => removeExercise(idx)} className="text-pixel-gray hover:text-pixel-red transition-colors"><X className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-3 gap-2 pl-8">
                  {[
                    { label: 'Sets',   field: 'targetSets'   as const, type: 'number', min: 1, val: String(ex.targetSets)   },
                    { label: 'Reps',   field: 'targetReps'   as const, type: 'text',   min: 0, val: ex.targetReps             },
                    { label: 'Weight', field: 'targetWeight' as const, type: 'number', min: 0, val: ex.targetWeight != null ? String(ex.targetWeight) : '' },
                  ].map(({ label, field, type, min, val }) => (
                    <div key={field}>
                      <label className="text-[9px] text-pixel-gray font-mono uppercase block mb-0.5">{label}</label>
                      <input type={type} min={min} value={val}
                        onChange={(e) => updateExercise(idx, { [field]: type === 'number' ? (e.target.value ? Number(e.target.value) : null) : e.target.value })}
                        className="pixel-input text-center text-sm py-1" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 pb-4">
        <Link href={`/workouts/${params.id}`} className="btn-ghost flex-1 justify-center">Cancel</Link>
        <button onClick={save} disabled={!name.trim() || selected.length === 0 || saving} className="btn-green btn-lg flex-1 justify-center">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}

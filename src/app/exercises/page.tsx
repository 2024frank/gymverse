'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Library, Zap } from 'lucide-react';
import ExerciseCard    from '@/components/exercises/ExerciseCard';
import ExerciseSearch  from '@/components/exercises/ExerciseSearch';
import PresetChips     from '@/components/exercises/PresetChips';
import { ExerciseGridSkeleton } from '@/components/ui/Skeleton';
import type { Exercise } from '@/types';

interface FilterOptions { muscles: string[]; equipment: string[]; categories: string[]; }
interface SearchResult  { exercises: Exercise[]; total: number; pages: number; }

export default function ExercisesPage() {
  const [search,    setSearch]    = useState('');
  const [muscle,    setMuscle]    = useState('');
  const [equipment, setEquipment] = useState('');
  const [category,  setCategory]  = useState('');
  const [page,      setPage]      = useState(1);

  const [result,      setResult]      = useState<SearchResult | null>(null);
  const [options,     setOptions]     = useState<FilterOptions | null>(null);
  const [initialLoad, setInitialLoad] = useState(true);
  const [refetching,  setRefetching]  = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    fetch('/api/exercises?options=true')
      .then((r) => r.json())
      .then(setOptions)
      .catch(console.error);
  }, []);

  const fetchExercises = useCallback(
    async (params: { search: string; muscle: string; equipment: string; category: string; page: number }) => {
      setRefetching(true);
      const sp = new URLSearchParams();
      if (params.search)    sp.set('search',    params.search);
      if (params.muscle)    sp.set('muscle',    params.muscle);
      if (params.equipment) sp.set('equipment', params.equipment);
      if (params.category)  sp.set('category',  params.category);
      sp.set('page',  String(params.page));
      sp.set('limit', '24');

      try {
        const res  = await fetch(`/api/exercises?${sp.toString()}`);
        const data = await res.json();
        setResult(data);
      } catch (err) {
        console.error(err);
      } finally {
        setRefetching(false);
        setInitialLoad(false);
      }
    },
    [],
  );

  // Debounced re-fetch on filter change
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchExercises({ search, muscle, equipment, category, page: 1 });
    }, 250);
    return () => clearTimeout(debounceRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, muscle, equipment, category]);

  // Page-change re-fetch
  useEffect(() => {
    fetchExercises({ search, muscle, equipment, category, page });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  // Preset handler — merges into current filter state
  function applyPreset(patch: { muscle?: string; category?: string; equipment?: string }) {
    if (patch.muscle    !== undefined) setMuscle(patch.muscle);
    if (patch.category  !== undefined) setCategory(patch.category);
    if (patch.equipment !== undefined) setEquipment(patch.equipment);
    setPage(1);
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="section-header">
        <Library className="w-5 h-5 text-pixel-cyan" />
        <h1 className="font-pixel text-sm text-pixel-white tracking-widest">Exercise Library</h1>
        <div className="section-header-line" />
        <span className="flex items-center gap-1.5 text-xs text-pixel-gray font-mono shrink-0">
          <Zap className="w-3 h-3 text-pixel-green" />
          1300+ GIFs
        </span>
      </div>

      {/* Goal presets */}
      <PresetChips
        activeMuscle={muscle}
        activeCategory={category}
        activeEquipment={equipment}
        onSelect={applyPreset}
      />

      {/* Search + Filters */}
      <ExerciseSearch
        search={search}       onSearch={(v) => { setSearch(v); setPage(1); }}
        muscle={muscle}       onMuscle={(v) => { setMuscle(v); setPage(1); }}
        equipment={equipment} onEquipment={(v) => { setEquipment(v); setPage(1); }}
        category={category}   onCategory={(v) => { setCategory(v); setPage(1); }}
        muscles={options?.muscles    ?? []}
        equipments={options?.equipment ?? []}
        categories={options?.categories ?? []}
        totalResults={result?.total ?? 0}
      />

      {/* Initial skeleton */}
      {initialLoad && <ExerciseGridSkeleton count={12} />}

      {/* Empty */}
      {!initialLoad && result?.exercises.length === 0 && (
        <div className="text-center py-16">
          <p className="font-pixel text-xs text-pixel-gray">NO EXERCISES FOUND</p>
          <p className="text-sm text-pixel-gray mt-2 font-mono">Try a different goal or clear filters</p>
        </div>
      )}

      {/* Grid */}
      {!initialLoad && result && result.exercises.length > 0 && (
        <>
          <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 transition-opacity duration-150 ${refetching ? 'opacity-50' : 'opacity-100'}`}>
            {result.exercises.map((ex) => (
              <ExerciseCard key={ex.id} exercise={ex} />
            ))}
          </div>

          {/* Pagination */}
          {result.pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-ghost btn-sm"
              >
                ← Prev
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(result.pages, 7) }, (_, i) => {
                  const p = page <= 4 ? i + 1 : page - 3 + i;
                  if (p < 1 || p > result.pages) return null;
                  return (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-8 h-8 text-xs font-mono font-bold border-2 transition-all ${
                        p === page
                          ? 'border-pixel-green text-pixel-green bg-pixel-green/10'
                          : 'border-pixel-border text-pixel-gray hover:border-pixel-light hover:text-pixel-white'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setPage((p) => Math.min(result.pages, p + 1))}
                disabled={page === result.pages}
                className="btn-ghost btn-sm"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

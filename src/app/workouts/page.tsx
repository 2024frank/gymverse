'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, ClipboardList, Loader2, Sword } from 'lucide-react';
import WorkoutCard from '@/components/workouts/WorkoutCard';
import type { Workout } from '@/types';

export default function WorkoutsPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    fetch('/api/workouts')
      .then((r) => r.json())
      .then((d) => setWorkouts(Array.isArray(d) ? d : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="section-header flex-1 mb-0">
          <ClipboardList className="w-5 h-5 text-pixel-orange" />
          <h1 className="font-pixel text-sm text-pixel-white tracking-widest">My Loadouts</h1>
          <div className="section-header-line" />
        </div>
        <Link href="/workouts/new" className="btn-green btn-sm shrink-0">
          <Plus className="w-3.5 h-3.5" />
          New Loadout
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48 text-pixel-gray">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          <span className="font-mono text-sm">Loading loadouts...</span>
        </div>
      ) : workouts.length === 0 ? (
        <div className="text-center py-20 space-y-4">
          <Sword className="w-12 h-12 text-pixel-muted mx-auto" />
          <p className="font-pixel text-xs text-pixel-gray">NO LOADOUTS YET</p>
          <p className="text-sm text-pixel-gray font-mono">Build your first workout to start training</p>
          <Link href="/workouts/new" className="btn-green btn-lg inline-flex mt-2">
            <Plus className="w-4 h-4" />
            Create First Loadout
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {workouts.map((w) => (
            <WorkoutCard key={w.id} workout={w} />
          ))}
          {/* Add new card */}
          <Link
            href="/workouts/new"
            className="pixel-card border-dashed border-pixel-muted flex flex-col items-center justify-center
                       gap-3 p-8 text-pixel-gray hover:text-pixel-green hover:border-pixel-green
                       transition-all duration-150 min-h-[200px]"
          >
            <Plus className="w-8 h-8" />
            <span className="text-xs font-mono font-bold uppercase tracking-widest">New Loadout</span>
          </Link>
        </div>
      )}
    </div>
  );
}

'use client';

import { Search, X, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface ExerciseSearchProps {
  search:       string;
  onSearch:     (v: string) => void;
  muscle:       string;
  onMuscle:     (v: string) => void;
  equipment:    string;
  onEquipment:  (v: string) => void;
  category:     string;
  onCategory:   (v: string) => void;
  muscles:      string[];
  equipments:   string[];
  categories:   string[];
  totalResults: number;
}

function FilterSelect({
  label, value, onChange, options,
}: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'pixel-input pr-8 appearance-none cursor-pointer text-xs capitalize',
          value && 'border-pixel-green text-pixel-green',
        )}
      >
        <option value="">{label}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-pixel-gray pointer-events-none" />
    </div>
  );
}

export default function ExerciseSearch({
  search, onSearch,
  muscle, onMuscle,
  equipment, onEquipment,
  category, onCategory,
  muscles, equipments, categories,
  totalResults,
}: ExerciseSearchProps) {
  const [showFilters, setShowFilters] = useState(false);

  const activeFilters = [muscle, equipment, category].filter(Boolean).length;
  const hasAny        = search || activeFilters > 0;

  function clearAll() {
    onSearch(''); onMuscle(''); onEquipment(''); onCategory('');
  }

  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <div className="space-y-3">
      {/* Search bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-pixel-gray" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search exercises, muscles, equipment…"
            className="pixel-input pl-9"
          />
          {search && (
            <button
              onClick={() => onSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-pixel-gray hover:text-pixel-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className={cn('btn btn-sm gap-2', showFilters || activeFilters > 0 ? 'btn-green' : 'btn-ghost')}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filter
          {activeFilters > 0 && (
            <span className="w-4 h-4 rounded-full bg-pixel-green text-pixel-black text-[9px] font-pixel flex items-center justify-center">
              {activeFilters}
            </span>
          )}
        </button>
      </div>

      {/* Filter dropdowns */}
      {showFilters && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 animate-slide-up">
          <FilterSelect
            label="Body Part"
            value={category}
            onChange={onCategory}
            options={categories.map((c) => ({ value: c, label: cap(c) }))}
          />
          <FilterSelect
            label="Muscle"
            value={muscle}
            onChange={onMuscle}
            options={muscles.map((m) => ({ value: m, label: cap(m) }))}
          />
          <FilterSelect
            label="Equipment"
            value={equipment}
            onChange={onEquipment}
            options={equipments.map((e) => ({ value: e, label: cap(e) }))}
          />
        </div>
      )}

      {/* Result count + clear */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-pixel-gray font-mono">
          <span className="text-pixel-green font-bold">{totalResults}</span> exercises found
          {totalResults > 0 && <span className="ml-1 text-pixel-muted">· all with GIFs</span>}
        </span>
        {hasAny && (
          <button
            onClick={clearAll}
            className="text-xs text-pixel-gray hover:text-pixel-red font-mono flex items-center gap-1 transition-colors"
          >
            <X className="w-3 h-3" /> Clear all
          </button>
        )}
      </div>
    </div>
  );
}

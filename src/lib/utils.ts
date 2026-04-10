import { type ClassValue, clsx } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/** Epley formula for estimated 1-rep max */
export function oneRepMax(weight: number, reps: number): number {
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30));
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatRelative(dateStr: string): string {
  const now  = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.floor((now - then) / 1000);

  if (diff < 60)       return 'just now';
  if (diff < 3600)     return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400)    return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800)   return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(dateStr);
}

export function muscleColor(muscle: string): string {
  const map: Record<string, string> = {
    chest:        'pixel-orange',
    biceps:       'pixel-cyan',
    triceps:      'pixel-cyan',
    shoulders:    'pixel-purple',
    lats:         'pixel-green',
    'middle back':'pixel-green',
    'lower back': 'pixel-green',
    traps:        'pixel-yellow',
    quadriceps:   'pixel-red',
    hamstrings:   'pixel-red',
    glutes:       'pixel-red',
    calves:       'pixel-red',
    abdominals:   'pixel-yellow',
    forearms:     'pixel-cyan',
    neck:         'pixel-light',
    abductors:    'pixel-pink',
    adductors:    'pixel-pink',
  };
  return map[muscle.toLowerCase()] ?? 'pixel-gray';
}

export function categoryIcon(category: string): string {
  const map: Record<string, string> = {
    strength:               '💪',
    cardio:                 '🏃',
    'olympic weightlifting':'🏋️',
    powerlifting:           '⚡',
    plyometrics:            '🦘',
    stretching:             '🧘',
    strongman:              '🪨',
  };
  return map[category.toLowerCase()] ?? '🏋️';
}

export function levelColor(level: string): 'pixel-green' | 'pixel-yellow' | 'pixel-red' {
  if (level === 'beginner')     return 'pixel-green';
  if (level === 'intermediate') return 'pixel-yellow';
  return 'pixel-red';
}

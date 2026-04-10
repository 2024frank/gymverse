'use client';

import { cn } from '@/lib/utils';

interface Preset {
  label:     string;
  emoji:     string;
  muscle?:   string;
  category?: string;
  equipment?: string;
}

const PRESETS: Preset[] = [
  { label: 'Glutes & Legs', emoji: '🍑', muscle: 'glutes'        },
  { label: 'Core & Abs',    emoji: '🔥', muscle: 'abs'           },
  { label: 'Arms',          emoji: '💪', category: 'upper arms'  },
  { label: 'Chest',         emoji: '🎯', category: 'chest'       },
  { label: 'Back',          emoji: '💚', category: 'back'        },
  { label: 'Shoulders',     emoji: '⚡', category: 'shoulders'   },
  { label: 'No Equipment',  emoji: '🏠', equipment: 'body weight'},
  { label: 'Cardio',        emoji: '🏃', category: 'cardio'      },
  { label: 'Full Body',     emoji: '🌟', category: 'full body'   },
];

interface PresetChipsProps {
  activeMuscle:    string;
  activeCategory:  string;
  activeEquipment: string;
  onSelect: (patch: { muscle?: string; category?: string; equipment?: string }) => void;
}

function isActive(preset: Preset, muscle: string, category: string, equipment: string): boolean {
  if (preset.muscle    && muscle    === preset.muscle)    return true;
  if (preset.category  && category  === preset.category)  return true;
  if (preset.equipment && equipment === preset.equipment) return true;
  return false;
}

export default function PresetChips({
  activeMuscle, activeCategory, activeEquipment, onSelect,
}: PresetChipsProps) {
  function handleClick(preset: Preset) {
    const active = isActive(preset, activeMuscle, activeCategory, activeEquipment);
    if (active) {
      // deselect — clear whatever this preset sets
      onSelect({
        muscle:    preset.muscle    ? '' : undefined,
        category:  preset.category  ? '' : undefined,
        equipment: preset.equipment ? '' : undefined,
      });
    } else {
      // select — apply preset
      onSelect({
        muscle:    preset.muscle    ?? '',
        category:  preset.category  ?? '',
        equipment: preset.equipment ?? '',
      });
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-[10px] text-pixel-gray font-mono uppercase tracking-widest">
        Quick Goals
      </p>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => {
          const active = isActive(preset, activeMuscle, activeCategory, activeEquipment);
          return (
            <button
              key={preset.label}
              onClick={() => handleClick(preset)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold',
                'border-2 transition-all duration-100 select-none',
                'active:translate-y-px',
                active
                  ? 'border-pixel-green bg-pixel-green text-pixel-black shadow-[2px_2px_0_rgba(0,0,0,0.4)]'
                  : 'border-pixel-border text-pixel-gray hover:border-pixel-green hover:text-pixel-green bg-transparent shadow-[2px_2px_0_rgba(0,0,0,0.3)]',
              )}
            >
              <span>{preset.emoji}</span>
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

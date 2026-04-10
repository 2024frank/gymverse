import { cn, muscleColor } from '@/lib/utils';

interface MuscleTagProps {
  muscle: string;
  primary?: boolean;
  className?: string;
}

const colorClassMap: Record<string, string> = {
  'pixel-orange': 'border-pixel-orange text-pixel-orange bg-pixel-orange/10',
  'pixel-cyan':   'border-pixel-cyan   text-pixel-cyan   bg-pixel-cyan/10',
  'pixel-green':  'border-pixel-green  text-pixel-green  bg-pixel-green/10',
  'pixel-purple': 'border-pixel-purple text-pixel-purple bg-pixel-purple/10',
  'pixel-yellow': 'border-pixel-yellow text-pixel-yellow bg-pixel-yellow/10',
  'pixel-red':    'border-pixel-red    text-pixel-red    bg-pixel-red/10',
  'pixel-pink':   'border-pixel-pink   text-pixel-pink   bg-pixel-pink/10',
  'pixel-gray':   'border-pixel-border text-pixel-gray   bg-pixel-border/20',
  'pixel-light':  'border-pixel-light  text-pixel-light  bg-pixel-light/10',
};

export default function MuscleTag({ muscle, primary = false, className }: MuscleTagProps) {
  const color = muscleColor(muscle);
  const classes = colorClassMap[color] ?? colorClassMap['pixel-gray'];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-mono font-bold uppercase tracking-widest px-2 py-0.5 border',
        classes,
        !primary && 'opacity-70',
        className,
      )}
    >
      {primary && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {muscle}
    </span>
  );
}

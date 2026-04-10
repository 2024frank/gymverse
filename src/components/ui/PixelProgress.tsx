import { cn } from '@/lib/utils';

interface PixelProgressProps {
  value: number;   // 0–100
  label?: string;
  color?: 'green' | 'cyan' | 'orange';
  className?: string;
  showValue?: boolean;
}

const colorMap = {
  green:  'from-pixel-green to-pixel-cyan',
  cyan:   'from-pixel-cyan to-pixel-purple',
  orange: 'from-pixel-orange to-pixel-yellow',
};

export default function PixelProgress({
  value, label, color = 'green', className, showValue = false,
}: PixelProgressProps) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div className={cn('space-y-1', className)}>
      {(label || showValue) && (
        <div className="flex justify-between items-center">
          {label    && <span className="text-xs text-pixel-gray font-mono uppercase tracking-widest">{label}</span>}
          {showValue && <span className="text-xs text-pixel-white font-mono">{Math.round(pct)}%</span>}
        </div>
      )}
      <div className="pixel-progress">
        <div
          className={cn('pixel-progress-bar bg-gradient-to-r', colorMap[color])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

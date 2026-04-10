import { cn } from '@/lib/utils';

type Color = 'green' | 'cyan' | 'orange' | 'red' | 'yellow' | 'purple' | 'gray';

interface BadgeProps {
  children: React.ReactNode;
  color?: Color;
  className?: string;
}

const colorMap: Record<Color, string> = {
  green:  'badge-green',
  cyan:   'badge-cyan',
  orange: 'badge-orange',
  red:    'badge-red',
  yellow: 'badge-yellow',
  purple: 'badge-purple',
  gray:   'badge-gray',
};

export default function Badge({ children, color = 'gray', className }: BadgeProps) {
  return (
    <span className={cn(colorMap[color], className)}>
      {children}
    </span>
  );
}

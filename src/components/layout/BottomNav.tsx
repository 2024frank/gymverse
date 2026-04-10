'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Library, ClipboardList, History } from 'lucide-react';
import { cn } from '@/lib/utils';

const navLinks = [
  { href: '/',          label: 'Home',      icon: LayoutDashboard },
  { href: '/exercises', label: 'Exercises', icon: Library         },
  { href: '/workouts',  label: 'Workouts',  icon: ClipboardList   },
  { href: '/history',   label: 'History',   icon: History         },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-pixel-black/95 backdrop-blur
                    border-t-2 border-pixel-border safe-area-pb">
      <div className="grid grid-cols-4 h-16">
        {navLinks.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 transition-all duration-100',
                active
                  ? 'text-pixel-green'
                  : 'text-pixel-gray hover:text-pixel-white',
              )}
            >
              <div className={cn(
                'w-10 h-8 flex items-center justify-center transition-all duration-100',
                active && 'bg-pixel-green/10 border border-pixel-green/30',
              )}>
                <Icon className={cn('w-4 h-4', active && 'drop-shadow-[0_0_6px_rgba(0,255,65,0.8)]')} />
              </div>
              <span className={cn('text-[9px] font-pixel tracking-wider', active ? 'text-pixel-green' : 'text-pixel-gray')}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

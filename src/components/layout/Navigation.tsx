'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dumbbell, LayoutDashboard, Library, ClipboardList, History, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const navLinks = [
  { href: '/',           label: 'Dashboard', icon: LayoutDashboard },
  { href: '/exercises',  label: 'Exercises',  icon: Library        },
  { href: '/workouts',   label: 'Workouts',   icon: ClipboardList  },
  { href: '/history',    label: 'History',    icon: History         },
];

export default function Navigation() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-pixel-black/95 backdrop-blur border-b-2 border-pixel-border">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 border-2 border-pixel-green flex items-center justify-center
                            group-hover:bg-pixel-green transition-colors duration-150">
              <Dumbbell className="w-4 h-4 text-pixel-green group-hover:text-pixel-black transition-colors duration-150" />
            </div>
            <span className="font-pixel text-[10px] text-pixel-green tracking-widest hidden sm:block"
                  style={{ textShadow: '0 0 15px rgba(0,255,65,0.5)' }}>
              GYMVERSE
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(({ href, label, icon: Icon }) => {
              const active = pathname === href || (href !== '/' && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn('nav-item', active && 'nav-item-active')}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile hamburger */}
          <button
            className="md:hidden btn-ghost btn-sm p-2 border-pixel-border"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t-2 border-pixel-border bg-pixel-dark animate-slide-up">
          {navLinks.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-6 py-3 text-sm font-mono font-bold uppercase tracking-widest',
                  'border-b border-pixel-border transition-colors duration-100',
                  active
                    ? 'text-pixel-green bg-pixel-green/5'
                    : 'text-pixel-gray hover:text-pixel-white hover:bg-pixel-muted/20',
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}

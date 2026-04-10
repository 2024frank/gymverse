import Link from 'next/link';
import { Home, Dumbbell } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
      <div className="font-pixel text-6xl text-pixel-green animate-pixel-pulse">404</div>
      <div>
        <p className="font-pixel text-xs text-pixel-white tracking-widest mb-2">STAGE NOT FOUND</p>
        <p className="text-pixel-gray font-mono text-sm">This page has been defeated or never existed.</p>
      </div>
      <div className="flex gap-3">
        <Link href="/" className="btn-green btn-sm">
          <Home className="w-3.5 h-3.5" /> Home Base
        </Link>
        <Link href="/exercises" className="btn-ghost btn-sm">
          <Dumbbell className="w-3.5 h-3.5" /> Exercise Library
        </Link>
      </div>
    </div>
  );
}

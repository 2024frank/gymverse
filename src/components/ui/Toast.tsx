'use client';

import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { Check, X, Trophy, AlertCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

type ToastType = 'success' | 'error' | 'pr' | 'info';

interface Toast {
  id:      string;
  type:    ToastType;
  message: string;
}

interface ToastCtx {
  toast: (message: string, type?: ToastType) => void;
}

const Ctx = createContext<ToastCtx>({ toast: () => {} });

export function useToast() { return useContext(Ctx); }

const icons: Record<ToastType, React.ReactNode> = {
  success: <Check       className="w-4 h-4 shrink-0" />,
  error:   <AlertCircle className="w-4 h-4 shrink-0" />,
  pr:      <Trophy      className="w-4 h-4 shrink-0" />,
  info:    <Info        className="w-4 h-4 shrink-0" />,
};

const colors: Record<ToastType, string> = {
  success: 'border-pixel-green  text-pixel-green  bg-pixel-green/10',
  error:   'border-pixel-red    text-pixel-red    bg-pixel-red/10',
  pr:      'border-pixel-yellow text-pixel-yellow bg-pixel-yellow/10',
  info:    'border-pixel-cyan   text-pixel-cyan   bg-pixel-cyan/10',
};

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    timerRef.current = setTimeout(() => onRemove(toast.id), 3500);
    return () => clearTimeout(timerRef.current);
  }, [toast.id, onRemove]);

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3 border-2 font-mono text-sm',
        'animate-slide-in pointer-events-auto',
        'shadow-[4px_4px_0_rgba(0,0,0,0.5)]',
        colors[toast.type],
      )}
    >
      {icons[toast.type]}
      <span className="flex-1">{toast.message}</span>
      <button onClick={() => onRemove(toast.id)} className="opacity-60 hover:opacity-100 transition-opacity ml-1">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
  }, []);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      {/* Toast container */}
      <div className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onRemove={remove} />
        ))}
      </div>
    </Ctx.Provider>
  );
}

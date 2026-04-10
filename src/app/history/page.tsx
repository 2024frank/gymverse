'use client';

import { useState, useEffect } from 'react';
import { History, Trophy, Zap, Clock, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { formatRelative, formatDuration } from '@/lib/utils';
import type { WorkoutSession, PersonalRecord } from '@/types';

interface HistoryData {
  sessions:     (WorkoutSession & { workout: { name: string } })[];
  prs:          PersonalRecord[];
  workoutCount: number;
}

export default function HistoryPage() {
  const [data,    setData]    = useState<HistoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState<'sessions' | 'prs'>('sessions');

  useEffect(() => {
    fetch('/api/history')
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-pixel-gray">
      <Loader2 className="w-6 h-6 animate-spin mr-2" />
      <span className="font-mono text-sm">Loading history...</span>
    </div>
  );

  const sessions = data?.sessions ?? [];
  const prs      = data?.prs      ?? [];
  const completedCount = sessions.filter((s) => s.completedAt).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="section-header">
        <History className="w-5 h-5 text-pixel-purple" />
        <h1 className="font-pixel text-sm text-pixel-white tracking-widest">History</h1>
        <div className="section-header-line" />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Sessions',  value: data?.workoutCount ?? 0, color: 'text-pixel-green',  icon: <CheckCircle2 className="w-4 h-4" /> },
          { label: 'This Month',      value: sessions.filter((s) => {
              const d = new Date(s.startedAt);
              const now = new Date();
              return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && s.completedAt;
            }).length,                                                  color: 'text-pixel-cyan',   icon: <Zap className="w-4 h-4" /> },
          { label: 'Personal Records',value: prs.length,               color: 'text-pixel-yellow', icon: <Trophy className="w-4 h-4" /> },
          { label: 'Avg Duration',    value: (() => {
              const done = sessions.filter((s) => s.duration);
              if (!done.length) return '—';
              return formatDuration(Math.floor(done.reduce((a, s) => a + (s.duration ?? 0), 0) / done.length));
            })(),                                                        color: 'text-pixel-orange', icon: <Clock className="w-4 h-4" /> },
        ].map(({ label, value, color, icon }) => (
          <div key={label} className="stat-card">
            <div className={`flex items-center gap-2 ${color}`}>
              {icon}
              <span className="stat-value text-lg">{value}</span>
            </div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex border-b-2 border-pixel-border">
        {(['sessions', 'prs'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-widest border-b-2 -mb-0.5 transition-all ${
              tab === t
                ? 'border-pixel-green text-pixel-green'
                : 'border-transparent text-pixel-gray hover:text-pixel-white'
            }`}
          >
            {t === 'sessions' ? `Sessions (${sessions.length})` : `PRs (${prs.length})`}
          </button>
        ))}
      </div>

      {/* Sessions list */}
      {tab === 'sessions' && (
        sessions.length === 0 ? (
          <div className="text-center py-16 space-y-2">
            <History className="w-10 h-10 text-pixel-muted mx-auto" />
            <p className="font-pixel text-xs text-pixel-gray">NO SESSIONS YET</p>
            <p className="text-sm text-pixel-gray">Complete your first workout to see history</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => {
              const completedSets = s.sets?.filter((st) => st.completed).length ?? 0;
              const totalSets     = s.sets?.length ?? 0;
              const pct           = totalSets ? Math.round((completedSets / totalSets) * 100) : 0;

              return (
                <div key={s.id} className="pixel-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-mono font-bold text-base text-pixel-white">
                          {s.workout?.name ?? 'Workout'}
                        </h3>
                        {s.completedAt
                          ? <span className="badge-green text-[9px]"><CheckCircle2 className="w-2.5 h-2.5" /> Done</span>
                          : <span className="badge-red   text-[9px]"><XCircle      className="w-2.5 h-2.5" /> Abandoned</span>
                        }
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-xs text-pixel-gray font-mono flex-wrap">
                        <span>{formatRelative(s.startedAt)}</span>
                        {s.duration && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDuration(s.duration)}</span>}
                        <span>{completedSets}/{totalSets} sets</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-pixel text-lg text-pixel-orange">{pct}%</div>
                      <div className="text-[9px] text-pixel-gray font-mono">completion</div>
                    </div>
                  </div>

                  {/* Volume breakdown */}
                  {s.sets && s.sets.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-pixel-border">
                      <div className="pixel-progress h-1.5 mb-2">
                        <div className="pixel-progress-bar" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {/* Unique exercises */}
                        {[...new Set(s.sets.map((st) => st.exerciseName))].slice(0, 4).map((name) => (
                          <span key={name} className="text-[10px] font-mono text-pixel-gray border border-pixel-border px-2 py-0.5 truncate max-w-[160px]">
                            {name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      )}

      {/* PRs list */}
      {tab === 'prs' && (
        prs.length === 0 ? (
          <div className="text-center py-16 space-y-2">
            <Trophy className="w-10 h-10 text-pixel-muted mx-auto" />
            <p className="font-pixel text-xs text-pixel-gray">NO PRs YET</p>
            <p className="text-sm text-pixel-gray">Log sets with weight and reps to track PRs</p>
          </div>
        ) : (
          <div className="space-y-2">
            {prs.map((pr) => (
              <div key={pr.id} className="pixel-card p-4 flex items-center gap-4">
                <Trophy className="w-5 h-5 text-pixel-yellow shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-mono font-bold text-sm text-pixel-white truncate">{pr.exerciseName}</div>
                  <div className="text-xs text-pixel-gray font-mono mt-0.5">{formatRelative(pr.achievedAt)}</div>
                </div>
                <div className="text-right shrink-0">
                  {pr.weight && pr.reps && (
                    <div className="font-mono font-bold text-pixel-orange">
                      {pr.weight}kg × {pr.reps}
                    </div>
                  )}
                  {pr.oneRepMax && (
                    <div className="text-xs text-pixel-yellow font-mono">{pr.oneRepMax}kg 1RM</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

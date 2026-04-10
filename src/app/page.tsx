import Link from 'next/link';
import {
  Dumbbell, ChevronRight, Play, Library, Trophy,
  Zap, TrendingUp, Target, Flame,
} from 'lucide-react';
import { prisma }   from '@/lib/db';
import { getAllExercises } from '@/lib/exercises';
import { formatRelative, formatDuration } from '@/lib/utils';

async function getDashboardData() {
  try {
    const [
      workouts,
      recentSessions,
      prs,
      totalSessions,
    ] = await Promise.all([
      prisma.workout.findMany({
        include: { exercises: { orderBy: { order: 'asc' }, take: 3 } },
        orderBy: { updatedAt: 'desc' },
        take: 3,
      }),
      prisma.workoutSession.findMany({
        where:   { completedAt: { not: null } },
        include: {
          workout: { select: { name: true } },
          sets:    { where: { completed: true } },
        },
        orderBy: { startedAt: 'desc' },
        take: 3,
      }),
      prisma.personalRecord.findMany({
        orderBy: { achievedAt: 'desc' },
        take: 3,
      }),
      prisma.workoutSession.count({ where: { completedAt: { not: null } } }),
    ]);

    // Streak: consecutive days with a completed session
    const allDates = await prisma.workoutSession.findMany({
      where: { completedAt: { not: null } },
      select: { completedAt: true },
      orderBy: { completedAt: 'desc' },
    });

    let streak = 0;
    const today   = new Date();
    today.setHours(0, 0, 0, 0);
    let checkDate = today;

    const daySet = new Set(
      allDates.map((s) => {
        const d = new Date(s.completedAt!);
        d.setHours(0, 0, 0, 0);
        return d.toISOString();
      }),
    );

    while (daySet.has(checkDate.toISOString())) {
      streak++;
      checkDate = new Date(checkDate.getTime() - 86_400_000);
    }

    return { workouts, recentSessions, prs, totalSessions, streak };
  } catch {
    return { workouts: [], recentSessions: [], prs: [], totalSessions: 0, streak: 0 };
  }
}

export default async function DashboardPage() {
  const [{ workouts, recentSessions, prs, totalSessions, streak }, exercises] = await Promise.all([
    getDashboardData(),
    getAllExercises().catch(() => []),
  ]);

  const totalExercises = exercises.length;
  const hasWorkouts    = workouts.length > 0;

  return (
    <div className="space-y-8">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative pixel-card p-6 md:p-8 overflow-hidden border-pixel-green"
           style={{ boxShadow: '4px 4px 0 rgba(0,255,65,0.15), 0 0 40px rgba(0,255,65,0.07)' }}>
        {/* BG decoration */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-4 -right-4 w-32 h-32 border-2 border-pixel-green/10 rotate-12" />
          <div className="absolute top-8 right-8 w-16 h-16 border border-pixel-green/10 rotate-45" />
          <div className="absolute bottom-4 right-24 w-8 h-8 border border-pixel-green/10" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
          <div className="flex-1">
            <div className="font-pixel text-[9px] text-pixel-green mb-3 tracking-widest opacity-80">
              WELCOME BACK, ATHLETE
            </div>
            <h1 className="font-pixel text-xl md:text-2xl text-pixel-white leading-relaxed mb-4"
                style={{ textShadow: '0 0 30px rgba(0,255,65,0.3)' }}>
              GYMVERSE
            </h1>
            <p className="text-pixel-gray font-mono text-sm max-w-md">
              {totalSessions === 0
                ? 'Your training journey starts now. Build a loadout and begin your first session.'
                : `${totalSessions} session${totalSessions !== 1 ? 's' : ''} completed. Keep pushing.`
              }
            </p>
          </div>

          {/* Quick action */}
          {hasWorkouts ? (
            <Link
              href={`/workouts/${workouts[0].id}/session`}
              className="btn-green btn-lg shrink-0 self-start md:self-auto"
              style={{ boxShadow: '4px 4px 0 rgba(0,0,0,0.5), 0 0 20px rgba(0,255,65,0.3)' }}
            >
              <Play className="w-5 h-5 fill-current" />
              Train Now
            </Link>
          ) : (
            <Link href="/workouts/new" className="btn-green btn-lg shrink-0 self-start md:self-auto">
              <Dumbbell className="w-5 h-5" />
              Build Loadout
            </Link>
          )}
        </div>
      </div>

      {/* ── STATS HUD ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label:  'Sessions',
            value:  totalSessions,
            icon:   <Zap className="w-4 h-4" />,
            color:  'text-pixel-green',
            border: 'border-pixel-green/30',
          },
          {
            label:  'Streak',
            value:  `${streak}d`,
            icon:   <Flame className="w-4 h-4" />,
            color:  'text-pixel-orange',
            border: 'border-pixel-orange/30',
          },
          {
            label:  'Loadouts',
            value:  workouts.length,
            icon:   <Target className="w-4 h-4" />,
            color:  'text-pixel-cyan',
            border: 'border-pixel-cyan/30',
          },
          {
            label:  'Exercises',
            value:  totalExercises,
            icon:   <Library className="w-4 h-4" />,
            color:  'text-pixel-purple',
            border: 'border-pixel-purple/30',
          },
        ].map(({ label, value, icon, color, border }) => (
          <div key={label} className={`stat-card border-2 ${border}`}>
            <div className={`flex items-center gap-2 ${color} mb-1`}>
              {icon}
              <span className={`font-pixel text-xl leading-none ${color}`}>{value}</span>
            </div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── MY LOADOUTS ──────────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-4">
          <div className="section-header">
            <Dumbbell className="w-4 h-4 text-pixel-orange" />
            <h2 className="font-pixel text-[10px] text-pixel-white tracking-widest">My Loadouts</h2>
            <div className="section-header-line" />
            <Link href="/workouts" className="text-xs text-pixel-gray hover:text-pixel-green font-mono flex items-center gap-0.5 transition-colors shrink-0">
              All <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          {!hasWorkouts ? (
            <div className="pixel-card p-8 text-center border-dashed border-pixel-muted space-y-3">
              <Dumbbell className="w-8 h-8 text-pixel-muted mx-auto" />
              <p className="font-pixel text-[9px] text-pixel-gray">NO LOADOUTS YET</p>
              <Link href="/workouts/new" className="btn-green btn-sm inline-flex">
                Create First Loadout
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {workouts.map((w) => (
                <div key={w.id} className="pixel-card p-4 flex items-center gap-4 group">
                  <div className="flex-1 min-w-0">
                    <div className="font-mono font-bold text-sm text-pixel-white group-hover:text-pixel-green transition-colors truncate">
                      {w.name}
                    </div>
                    <div className="flex gap-3 mt-1 text-xs text-pixel-gray font-mono">
                      <span>{w.exercises.length} exercises</span>
                      <span>·</span>
                      <span>{w.exercises.reduce((s, e) => s + e.targetSets, 0)} sets</span>
                    </div>
                    <div className="flex gap-1 mt-1.5 flex-wrap">
                      {w.exercises.slice(0, 2).map((e) => (
                        <span key={e.id} className="text-[9px] font-mono text-pixel-gray border border-pixel-border px-1.5 py-0.5 truncate max-w-[120px]">
                          {e.exerciseName}
                        </span>
                      ))}
                      {w.exercises.length > 2 && (
                        <span className="text-[9px] font-mono text-pixel-gray border border-pixel-border px-1.5 py-0.5">
                          +{w.exercises.length - 2}
                        </span>
                      )}
                    </div>
                  </div>
                  <Link
                    href={`/workouts/${w.id}/session`}
                    className="btn-green btn-sm shrink-0"
                  >
                    <Play className="w-3 h-3 fill-current" /> Start
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT COLUMN ─────────────────────────────────────────────── */}
        <div className="space-y-4">

          {/* Recent sessions */}
          <div className="space-y-3">
            <div className="section-header">
              <TrendingUp className="w-4 h-4 text-pixel-cyan" />
              <h2 className="font-pixel text-[10px] text-pixel-white tracking-widest">Recent</h2>
              <div className="section-header-line" />
              <Link href="/history" className="text-xs text-pixel-gray hover:text-pixel-green font-mono flex items-center gap-0.5 transition-colors shrink-0">
                All <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            {recentSessions.length === 0 ? (
              <div className="pixel-card p-4 text-center space-y-1">
                <p className="text-xs text-pixel-gray font-mono">No sessions yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentSessions.map((s) => (
                  <div key={s.id} className="pixel-card p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm text-pixel-white font-bold truncate">
                        {s.workout?.name ?? 'Workout'}
                      </span>
                      <span className="badge-green text-[9px] shrink-0">Done</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-pixel-gray font-mono">
                      <span>{formatRelative(s.startedAt.toISOString())}</span>
                      {s.duration && <span>{formatDuration(s.duration)}</span>}
                      <span>{s.sets.length} sets</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PRs */}
          {prs.length > 0 && (
            <div className="space-y-3">
              <div className="section-header">
                <Trophy className="w-4 h-4 text-pixel-yellow" />
                <h2 className="font-pixel text-[10px] text-pixel-white tracking-widest">Top PRs</h2>
                <div className="section-header-line" />
              </div>
              <div className="space-y-2">
                {prs.map((pr) => (
                  <div key={pr.id} className="pixel-card p-3 border-pixel-yellow/20">
                    <div className="font-mono text-sm text-pixel-white truncate">{pr.exerciseName}</div>
                    <div className="flex items-center justify-between mt-1">
                      {pr.weight && pr.reps && (
                        <span className="text-xs text-pixel-orange font-mono font-bold">
                          {pr.weight}kg × {pr.reps}
                        </span>
                      )}
                      {pr.oneRepMax && (
                        <span className="text-xs text-pixel-yellow font-mono">
                          {pr.oneRepMax}kg 1RM
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick links */}
          <div className="space-y-2">
            <div className="section-header">
              <Library className="w-4 h-4 text-pixel-purple" />
              <h2 className="font-pixel text-[10px] text-pixel-white tracking-widest">Explore</h2>
              <div className="section-header-line" />
            </div>
            {[
              { href: '/exercises?category=chest',        label: '🎯 Chest'       },
              { href: '/exercises?category=back',         label: '💚 Back'        },
              { href: '/exercises?category=upper+arms',   label: '💪 Arms'        },
              { href: '/exercises?category=lower+legs',   label: '🦵 Legs'        },
              { href: '/exercises?equipment=body+weight', label: '🏠 Bodyweight'  },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center justify-between p-2.5 border border-pixel-border
                           hover:border-pixel-green hover:bg-pixel-green/5 transition-all text-sm font-mono text-pixel-gray hover:text-pixel-white"
              >
                {label}
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

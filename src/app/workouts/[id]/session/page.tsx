'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Play, Pause, Check, ChevronLeft, ChevronRight,
  Trophy, Clock, Zap, Loader2, X, RotateCcw,
} from 'lucide-react';
import { formatDuration, oneRepMax } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import type { WorkoutSession, SessionSet, WorkoutExercise } from '@/types';

interface LocalSet extends SessionSet {
  localReps:   string;
  localWeight: string;
}

const REST_SECONDS = 90;

export default function SessionPage({ params }: { params: { id: string } }) {
  const router = useRouter();

  const [session,      setSession]      = useState<WorkoutSession | null>(null);
  const [exercises,    setExercises]    = useState<WorkoutExercise[]>([]);
  const [sets,         setSets]         = useState<LocalSet[]>([]);
  const { toast } = useToast();
  const [loading,      setLoading]      = useState(true);
  const [starting,     setStarting]     = useState(false);
  const [currentExIdx, setCurrentExIdx] = useState(0);
  const [finishing,    setFinishing]    = useState(false);

  // Elapsed timer
  const [elapsed,     setElapsed]     = useState(0);
  const [timerActive, setTimerActive] = useState(true);
  const elapsedRef = useRef<ReturnType<typeof setInterval>>();

  // Rest timer
  const [restSeconds,  setRestSeconds]  = useState(0);
  const [restActive,   setRestActive]   = useState(false);
  const restRef = useRef<ReturnType<typeof setInterval>>();

  // PRs scored this session
  const [prs, setPrs] = useState<string[]>([]);

  // ── Start / load session ──────────────────────────────────────────────────
  useEffect(() => {
    async function start() {
      setStarting(true);
      const res  = await fetch(`/api/workouts/${params.id}/sessions`, { method: 'POST' });
      const data = await res.json();
      setSession(data);
      setExercises(data.workout?.exercises ?? []);
      const local: LocalSet[] = (data.sets as SessionSet[]).map((s) => ({
        ...s,
        localReps:   s.reps   != null ? String(s.reps)   : '',
        localWeight: s.weight != null ? String(s.weight) : '',
      }));
      setSets(local);
      setStarting(false);
      setLoading(false);
    }
    start().catch(() => setLoading(false));
  }, [params.id]);

  // ── Elapsed clock ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!timerActive) { clearInterval(elapsedRef.current); return; }
    elapsedRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(elapsedRef.current);
  }, [timerActive]);

  // ── Rest countdown ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!restActive) { clearInterval(restRef.current); return; }
    restRef.current = setInterval(() => {
      setRestSeconds((r) => {
        if (r <= 1) { setRestActive(false); return 0; }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(restRef.current);
  }, [restActive]);

  function startRest() {
    setRestSeconds(REST_SECONDS);
    setRestActive(true);
  }

  function skipRest() {
    setRestSeconds(0);
    setRestActive(false);
  }

  // ── Current exercise sets ─────────────────────────────────────────────────
  const currentExercise = exercises[currentExIdx];
  const currentSets = sets.filter((s) => s.exerciseId === currentExercise?.exerciseId);
  const allSets     = sets;
  const completedCount = allSets.filter((s) => s.completed).length;
  const progress = allSets.length > 0 ? (completedCount / allSets.length) * 100 : 0;

  // ── Log a set ─────────────────────────────────────────────────────────────
  const logSet = useCallback(async (setId: string) => {
    if (!session) return;
    const local = sets.find((s) => s.id === setId);
    if (!local) return;

    const reps   = local.localReps   ? Number(local.localReps)   : undefined;
    const weight = local.localWeight ? Number(local.localWeight) : undefined;

    const res = await fetch(`/api/sessions/${session.id}/sets`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ setId, reps, weight, completed: true }),
    });
    const updated = await res.json();

    setSets((prev) =>
      prev.map((s) => s.id === setId ? { ...s, ...updated, localReps: s.localReps, localWeight: s.localWeight, completed: true } : s),
    );

    // Feedback + PR check
    toast('Set logged!', 'success');
    if (reps && weight) {
      const orm = oneRepMax(weight, reps);
      setPrs((p) => [...p, `${local.exerciseName}: ${weight}kg × ${reps} (${orm}kg 1RM)`]);
      toast(`🏆 Possible PR! ${local.exerciseName} ${orm}kg 1RM`, 'pr');
    }

    startRest();
  }, [session, sets]);

  function uncomplete(setId: string) {
    setSets((prev) => prev.map((s) => s.id === setId ? { ...s, completed: false, completedAt: null } : s));
    skipRest();
  }

  function updateLocal(setId: string, field: 'localReps' | 'localWeight', value: string) {
    setSets((prev) => prev.map((s) => s.id === setId ? { ...s, [field]: value } : s));
  }

  // ── Finish session ────────────────────────────────────────────────────────
  async function finishSession() {
    if (!session) return;
    setFinishing(true);
    setTimerActive(false);
    skipRest();
    toast(allComplete ? '🏆 Session complete! Great work!' : 'Session saved', allComplete ? 'pr' : 'info');

    await fetch(`/api/sessions/${session.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        completedAt: new Date().toISOString(),
        duration:    elapsed,
      }),
    });

    router.push(`/workouts/${params.id}?finished=1`);
  }

  if (loading || starting) return (
    <div className="flex flex-col items-center justify-center h-[60vh] text-pixel-gray gap-3">
      <Loader2 className="w-8 h-8 animate-spin text-pixel-green" />
      <span className="font-pixel text-[9px] text-pixel-green animate-pulse">INITIALIZING SESSION...</span>
    </div>
  );

  if (!session || !currentExercise) return (
    <div className="text-center py-20">
      <p className="font-pixel text-xs text-pixel-gray">SESSION ERROR</p>
      <Link href="/workouts" className="btn-ghost btn-sm mt-4 inline-flex">← Back</Link>
    </div>
  );

  const allComplete = completedCount === allSets.length && allSets.length > 0;

  return (
    <div className="max-w-lg mx-auto space-y-4 pb-8">
      {/* Top bar */}
      <div className="flex items-center justify-between py-2">
        <Link href={`/workouts/${params.id}`} className="text-xs text-pixel-gray hover:text-pixel-white font-mono flex items-center gap-1 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Quit
        </Link>
        <div className="font-pixel text-xs text-pixel-green flex items-center gap-2">
          <Clock className="w-3.5 h-3.5" />
          {formatDuration(elapsed)}
        </div>
        <button onClick={() => setTimerActive((v) => !v)} className="text-pixel-gray hover:text-pixel-white transition-colors">
          {timerActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-pixel-gray font-mono">
          <span>{completedCount}/{allSets.length} sets</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="pixel-progress h-2">
          <div className="pixel-progress-bar" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Rest timer overlay */}
      {restActive && (
        <div className="pixel-card border-pixel-cyan p-4 animate-slide-up"
             style={{ boxShadow: '0 0 20px rgba(0,212,255,0.3)' }}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[9px] font-pixel text-pixel-cyan mb-1">REST</div>
              <div className="font-pixel text-3xl text-pixel-cyan" style={{ textShadow: '0 0 20px rgba(0,212,255,0.7)' }}>
                {formatDuration(restSeconds)}
              </div>
            </div>
            <div className="text-right space-y-2">
              <button onClick={skipRest} className="btn-ghost btn-sm flex items-center gap-1">
                <X className="w-3 h-3" /> Skip
              </button>
              <button onClick={() => setRestSeconds((r) => r + 30)} className="btn-cyan btn-sm flex items-center gap-1">
                +30s
              </button>
            </div>
          </div>
          <div className="pixel-progress h-1.5 mt-3">
            <div
              className="h-full bg-pixel-cyan transition-all duration-1000"
              style={{ width: `${(restSeconds / REST_SECONDS) * 100}%`, boxShadow: '0 0 8px rgba(0,212,255,0.6)' }}
            />
          </div>
        </div>
      )}

      {/* PR notification */}
      {prs.length > 0 && (
        <div className="pixel-card border-pixel-yellow p-3 flex items-start gap-3 animate-slide-up"
             style={{ boxShadow: '0 0 20px rgba(255,215,0,0.2)' }}>
          <Trophy className="w-5 h-5 text-pixel-yellow shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="text-[9px] font-pixel text-pixel-yellow mb-1">NEW PR!</div>
            <div className="text-xs font-mono text-pixel-white">{prs[prs.length - 1]}</div>
          </div>
          <button onClick={() => setPrs([])} className="text-pixel-gray hover:text-pixel-white shrink-0">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Exercise navigation */}
      <div className="pixel-card p-4 space-y-4">
        {/* Exercise header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentExIdx((i) => Math.max(0, i - 1))}
            disabled={currentExIdx === 0}
            className="btn-ghost btn-sm px-2 disabled:opacity-30"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="text-center flex-1">
            <div className="text-[9px] font-pixel text-pixel-orange tracking-widest mb-1">
              Exercise {currentExIdx + 1} / {exercises.length}
            </div>
            <Link
              href={`/exercises/${currentExercise.exerciseId}`}
              target="_blank"
              className="font-mono font-bold text-base text-pixel-white hover:text-pixel-green transition-colors line-clamp-2 leading-snug"
            >
              {currentExercise.exerciseName}
            </Link>
            <div className="text-xs text-pixel-gray font-mono mt-1">
              Target: {currentExercise.targetSets} × {currentExercise.targetReps}
              {currentExercise.targetWeight ? ` @ ${currentExercise.targetWeight}kg` : ''}
            </div>
          </div>

          <button
            onClick={() => setCurrentExIdx((i) => Math.min(exercises.length - 1, i + 1))}
            disabled={currentExIdx === exercises.length - 1}
            className="btn-ghost btn-sm px-2 disabled:opacity-30"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Sets table */}
        <div className="space-y-2">
          {/* Header */}
          <div className="grid grid-cols-[2rem_1fr_1fr_2.5rem] gap-2 text-[10px] text-pixel-gray font-mono uppercase tracking-widest px-1">
            <span>Set</span><span>Reps</span><span>Weight</span><span></span>
          </div>

          {currentSets.map((s, i) => (
            <div
              key={s.id}
              className={`grid grid-cols-[2rem_1fr_1fr_2.5rem] gap-2 items-center p-2 border-2 transition-all duration-150
                ${s.completed
                  ? 'border-pixel-green bg-pixel-green/5'
                  : 'border-pixel-border bg-pixel-dark'
                }`}
            >
              {/* Set number */}
              <span className={`font-pixel text-[8px] text-center ${s.completed ? 'text-pixel-green' : 'text-pixel-gray'}`}>
                {i + 1}
              </span>

              {/* Reps */}
              <input
                type="number"
                min={0}
                value={s.localReps}
                onChange={(e) => updateLocal(s.id, 'localReps', e.target.value)}
                disabled={s.completed}
                placeholder={currentExercise.targetReps}
                className="pixel-input text-center text-sm py-1.5 disabled:opacity-60 disabled:cursor-default"
              />

              {/* Weight */}
              <input
                type="number"
                min={0}
                step={0.5}
                value={s.localWeight}
                onChange={(e) => updateLocal(s.id, 'localWeight', e.target.value)}
                disabled={s.completed}
                placeholder={currentExercise.targetWeight ? String(currentExercise.targetWeight) : 'kg'}
                className="pixel-input text-center text-sm py-1.5 disabled:opacity-60 disabled:cursor-default"
              />

              {/* Log / Undo */}
              {s.completed ? (
                <button onClick={() => uncomplete(s.id)} className="flex items-center justify-center">
                  <RotateCcw className="w-4 h-4 text-pixel-gray hover:text-pixel-orange transition-colors" />
                </button>
              ) : (
                <button
                  onClick={() => logSet(s.id)}
                  className="flex items-center justify-center w-8 h-8 border-2 border-pixel-green
                             text-pixel-green hover:bg-pixel-green hover:text-pixel-black transition-all"
                >
                  <Check className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Exercise navigation dots */}
      <div className="flex justify-center gap-2 py-1">
        {exercises.map((ex, i) => {
          const exSets    = sets.filter((s) => s.exerciseId === ex.exerciseId);
          const exDone    = exSets.filter((s) => s.completed).length;
          const allDone   = exDone === exSets.length && exSets.length > 0;
          return (
            <button
              key={ex.id}
              onClick={() => setCurrentExIdx(i)}
              className={`w-2.5 h-2.5 border transition-all ${
                i === currentExIdx
                  ? 'border-pixel-orange bg-pixel-orange w-6'
                  : allDone
                  ? 'border-pixel-green bg-pixel-green'
                  : 'border-pixel-border bg-transparent hover:border-pixel-light'
              }`}
              title={ex.exerciseName}
            />
          );
        })}
      </div>

      {/* Finish button */}
      <button
        onClick={finishSession}
        disabled={finishing}
        className={`w-full btn-lg font-bold ${allComplete ? 'btn-green' : 'btn-orange'}`}
        style={allComplete ? { boxShadow: '0 0 20px rgba(0,255,65,0.4)' } : {}}
      >
        {finishing ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
        ) : allComplete ? (
          <><Trophy className="w-4 h-4 fill-current" /> Complete Session!</>
        ) : (
          <><Zap className="w-4 h-4" /> Finish Early</>
        )}
      </button>
    </div>
  );
}

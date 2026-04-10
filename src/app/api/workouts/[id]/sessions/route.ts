import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const sessions = await prisma.workoutSession.findMany({
      where: { workoutId: params.id },
      include: { sets: true },
      orderBy: { startedAt: 'desc' },
    });
    return NextResponse.json(sessions);
  } catch (err) {
    console.error('[GET /api/workouts/[id]/sessions]', err);
    return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const body = await req.json().catch(() => ({}));

    // Get workout exercises to pre-create empty set rows
    const workout = await prisma.workout.findUnique({
      where: { id: params.id },
      include: { exercises: { orderBy: { order: 'asc' } } },
    });
    if (!workout) return NextResponse.json({ error: 'Workout not found' }, { status: 404 });

    const setRows = workout.exercises.flatMap((we) =>
      Array.from({ length: we.targetSets }, (_, i) => ({
        exerciseId:   we.exerciseId,
        exerciseName: we.exerciseName,
        setNumber:    i + 1,
        completed:    false,
      })),
    );

    const session = await prisma.workoutSession.create({
      data: {
        workoutId: params.id,
        notes:     body.notes ?? null,
        sets:      { create: setRows },
      },
      include: { sets: true, workout: { include: { exercises: { orderBy: { order: 'asc' } } } } },
    });

    return NextResponse.json(session, { status: 201 });
  } catch (err) {
    console.error('[POST /api/workouts/[id]/sessions]', err);
    return NextResponse.json({ error: 'Failed to start session' }, { status: 500 });
  }
}

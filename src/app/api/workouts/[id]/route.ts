import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const workout = await prisma.workout.findUnique({
      where: { id: params.id },
      include: {
        exercises: { orderBy: { order: 'asc' } },
        _count: { select: { sessions: true } },
      },
    });
    if (!workout) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(workout);
  } catch (err) {
    console.error('[GET /api/workouts/[id]]', err);
    return NextResponse.json({ error: 'Failed to fetch workout' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const body = await req.json();
    const { name, description, exercises } = body;

    // Delete old exercises and recreate
    await prisma.workoutExercise.deleteMany({ where: { workoutId: params.id } });

    const workout = await prisma.workout.update({
      where: { id: params.id },
      data: {
        name,
        description: description ?? null,
        exercises: {
          create: exercises.map((e: {
            exerciseId: string; exerciseName: string; order: number;
            targetSets?: number; targetReps?: string; targetWeight?: number; notes?: string;
          }) => ({
            exerciseId:   e.exerciseId,
            exerciseName: e.exerciseName,
            order:        e.order,
            targetSets:   e.targetSets   ?? 3,
            targetReps:   e.targetReps   ?? '8-12',
            targetWeight: e.targetWeight ?? null,
            notes:        e.notes        ?? null,
          })),
        },
      },
      include: { exercises: { orderBy: { order: 'asc' } } },
    });

    return NextResponse.json(workout);
  } catch (err) {
    console.error('[PUT /api/workouts/[id]]', err);
    return NextResponse.json({ error: 'Failed to update workout' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await prisma.workout.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[DELETE /api/workouts/[id]]', err);
    return NextResponse.json({ error: 'Failed to delete workout' }, { status: 500 });
  }
}

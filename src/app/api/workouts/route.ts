import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const workouts = await prisma.workout.findMany({
      include: {
        exercises: { orderBy: { order: 'asc' } },
        _count: { select: { sessions: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return NextResponse.json(workouts);
  } catch (err) {
    console.error('[GET /api/workouts]', err);
    return NextResponse.json({ error: 'Failed to fetch workouts' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, description, exercises } = body as {
      name: string;
      description?: string;
      exercises: Array<{
        exerciseId: string;
        exerciseName: string;
        order: number;
        targetSets?: number;
        targetReps?: string;
        targetWeight?: number;
        notes?: string;
      }>;
    };

    const workout = await prisma.workout.create({
      data: {
        name,
        description: description ?? null,
        exercises: {
          create: exercises.map((e) => ({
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

    return NextResponse.json(workout, { status: 201 });
  } catch (err) {
    console.error('[POST /api/workouts]', err);
    return NextResponse.json({ error: 'Failed to create workout' }, { status: 500 });
  }
}

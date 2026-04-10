import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { oneRepMax } from '@/lib/utils';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const body = await req.json() as {
      setId: string;
      reps?: number;
      weight?: number;
      completed: boolean;
    };

    const updated = await prisma.sessionSet.update({
      where: { id: body.setId },
      data: {
        reps:        body.reps     ?? undefined,
        weight:      body.weight   ?? undefined,
        completed:   body.completed,
        completedAt: body.completed ? new Date() : null,
      },
    });

    // Check / update personal records if set was completed with weight+reps
    if (body.completed && body.reps && body.weight) {
      const oRM = oneRepMax(body.weight, body.reps);

      const existing = await prisma.personalRecord.findFirst({
        where: { exerciseId: updated.exerciseId },
        orderBy: { oneRepMax: 'desc' },
      });

      if (!existing || (existing.oneRepMax ?? 0) < oRM) {
        await prisma.personalRecord.create({
          data: {
            exerciseId:   updated.exerciseId,
            exerciseName: updated.exerciseName,
            weight:       body.weight,
            reps:         body.reps,
            oneRepMax:    oRM,
            sessionId:    params.id,
          },
        });
      }
    }

    return NextResponse.json(updated);
  } catch (err) {
    console.error('[PATCH /api/sessions/[id]/sets]', err);
    return NextResponse.json({ error: 'Failed to update set' }, { status: 500 });
  }
}

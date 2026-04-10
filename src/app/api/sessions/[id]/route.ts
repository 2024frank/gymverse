import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const session = await prisma.workoutSession.findUnique({
      where: { id: params.id },
      include: {
        sets: { orderBy: [{ exerciseId: 'asc' }, { setNumber: 'asc' }] },
        workout: { include: { exercises: { orderBy: { order: 'asc' } } } },
      },
    });
    if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    return NextResponse.json(session);
  } catch (err) {
    console.error('[GET /api/sessions/[id]]', err);
    return NextResponse.json({ error: 'Failed to fetch session' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const body = await req.json();

    const session = await prisma.workoutSession.update({
      where: { id: params.id },
      data: {
        completedAt: body.completedAt ?? undefined,
        duration:    body.duration    ?? undefined,
        notes:       body.notes       ?? undefined,
      },
      include: {
        sets: { orderBy: [{ exerciseId: 'asc' }, { setNumber: 'asc' }] },
      },
    });

    return NextResponse.json(session);
  } catch (err) {
    console.error('[PATCH /api/sessions/[id]]', err);
    return NextResponse.json({ error: 'Failed to update session' }, { status: 500 });
  }
}

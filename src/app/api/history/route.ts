import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [sessions, prs, workoutCount] = await Promise.all([
      prisma.workoutSession.findMany({
        include: {
          sets:    { where: { completed: true } },
          workout: { select: { name: true } },
        },
        orderBy: { startedAt: 'desc' },
        take: 20,
      }),
      prisma.personalRecord.findMany({
        orderBy: { achievedAt: 'desc' },
        take: 10,
      }),
      prisma.workoutSession.count({ where: { completedAt: { not: null } } }),
    ]);

    return NextResponse.json({ sessions, prs, workoutCount });
  } catch (err) {
    console.error('[GET /api/history]', err);
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
  }
}

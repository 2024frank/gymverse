import { NextRequest, NextResponse } from 'next/server';
import { getExerciseById } from '@/lib/exercises';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const exercise = await getExerciseById(params.id);
    if (!exercise) {
      return NextResponse.json({ error: 'Exercise not found' }, { status: 404 });
    }
    return NextResponse.json(exercise);
  } catch (err) {
    console.error('[/api/exercises/[id]]', err);
    return NextResponse.json({ error: 'Failed to load exercise' }, { status: 500 });
  }
}

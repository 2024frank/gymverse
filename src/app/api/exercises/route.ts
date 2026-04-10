import { NextRequest, NextResponse } from 'next/server';
import { searchExercises, getFilterOptions } from '@/lib/exercises';

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;

    if (sp.get('options') === 'true') {
      const opts = await getFilterOptions();
      return NextResponse.json(opts);
    }

    const result = await searchExercises({
      search:    sp.get('search')    ?? undefined,
      muscle:    sp.get('muscle')    ?? undefined,
      equipment: sp.get('equipment') ?? undefined,
      category:  sp.get('category')  ?? undefined,
      level:     sp.get('level')     ?? undefined,
      page:      sp.get('page')  ? Number(sp.get('page'))  : 1,
      limit:     sp.get('limit') ? Number(sp.get('limit')) : 24,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error('[/api/exercises]', err);
    return NextResponse.json({ error: 'Failed to load exercises' }, { status: 500 });
  }
}

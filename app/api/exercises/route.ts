import { NextRequest, NextResponse } from "next/server";
import {
  filterExercises,
  getAllExercises,
  getCatalogStats,
  getExerciseFilterOptions,
  parseExerciseFilters,
} from "@/lib/exercises";

export function GET(request: NextRequest) {
  const filters = parseExerciseFilters(request.nextUrl.searchParams);
  const matches = filterExercises(filters);

  return NextResponse.json({
    data: matches.slice(0, filters.limit),
    meta: {
      totalExercises: getAllExercises().length,
      matchCount: matches.length,
      filters,
      options: getExerciseFilterOptions(),
      stats: getCatalogStats(),
    },
  });
}

import { NextResponse } from "next/server";
import { getExerciseById } from "@/lib/exercises";

type ExerciseRouteProps = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: ExerciseRouteProps) {
  const { id } = await params;
  const exercise = getExerciseById(id);

  if (!exercise) {
    return NextResponse.json(
      {
        message: `Exercise "${id}" was not found in the normalized library.`,
      },
      { status: 404 },
    );
  }

  return NextResponse.json({ data: exercise });
}

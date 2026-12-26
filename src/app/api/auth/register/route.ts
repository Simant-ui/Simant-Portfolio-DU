import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Public user registration is disabled. Administrator login only." },
    { status: 403 }
  );
}

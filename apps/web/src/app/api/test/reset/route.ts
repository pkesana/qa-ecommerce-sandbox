import { NextResponse } from "next/server";
import { resetAndSeedDatabase } from "@/lib/seed-data";

export async function POST() {
  try {
    const summary = await resetAndSeedDatabase();
    return NextResponse.json({
      ok: true,
      message: "Database reset and re-seeded.",
      ...summary,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to reset database.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

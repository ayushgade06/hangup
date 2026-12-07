import { NextResponse } from "next/server";
import { aiEnabled } from "@/lib/claude";

export function GET() {
  return NextResponse.json({ ok: true, ai: aiEnabled() }, { headers: { "cache-control": "no-store" } });
}

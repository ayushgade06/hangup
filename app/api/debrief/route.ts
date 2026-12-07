import { NextResponse } from "next/server";
import { handleDebrief } from "@/lib/debriefHandler";

export async function POST(req: Request) {
  const { status, body } = await handleDebrief(req);
  return NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
}

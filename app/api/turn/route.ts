import { NextResponse } from "next/server";
import { handleTurn } from "@/lib/turnHandler";

export async function POST(req: Request) {
  const { status, body } = await handleTurn(req);
  return NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
}

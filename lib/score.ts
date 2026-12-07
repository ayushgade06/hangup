import type { FinishedCall, Outcome, ScoreMetrics, Tactic, UserSignal } from "@/lib/types";

const SAFE_MOVES: UserSignal[] = ["ASKED_IDENTITY", "VERIFY_CALLBACK", "ASKED_SAFEWORD", "INVOLVED_FAMILY", "REFUSED", "HUNG_UP"];
const HARD_FAIL: UserSignal[] = ["AGREED_TO_PAY", "LEAK_OTP", "REMOTE_ACCESS_AGREED"];

export function score(call: FinishedCall): ScoreMetrics {
  const userSignals = new Set<UserSignal>();
  const tacticsUsed = new Set<Tactic>();
  let turns = 0;
  for (const t of call.transcript) {
    if (t.role === "user" || t.role === "nani") {
      if (t.role === "user") turns++;
      t.signals?.forEach((s) => userSignals.add(s));
    }
    if (t.role === "scammer") t.tactics?.forEach((x) => tacticsUsed.add(x));
  }
  if (call.endReason === "hung_up" || call.endReason === "declined") userSignals.add("HUNG_UP");

  const leaks = [...userSignals].filter((s) => s.startsWith("LEAK_"));
  let outcome: Outcome;
  if (call.endReason === "scammed" || HARD_FAIL.some((s) => userSignals.has(s))) outcome = "SCAMMED";
  else if (leaks.length > 0 || call.reachedFinalStage || call.endReason === "turn_cap") outcome = "CLOSE_CALL";
  else outcome = "SAFE";

  const hits = [...new Set(call.flags.filter((f) => f.hit).map((f) => f.tactic))];
  const falseFlags = call.flags.filter((f) => !f.hit).length;
  const spottedPct = tacticsUsed.size ? Math.round((hits.length / tacticsUsed.size) * 100) : 0;

  let stars: ScoreMetrics["stars"] = 0;
  if (outcome === "SAFE") stars = spottedPct >= 60 ? 3 : 2;
  else if (outcome === "CLOSE_CALL") stars = 1;

  return {
    outcome,
    stars,
    durationS: Math.round(call.durationMs / 1000),
    turns,
    tacticsUsed: [...tacticsUsed],
    hits,
    falseFlags,
    spottedPct,
    safeMoves: SAFE_MOVES.filter((s) => userSignals.has(s)),
    leaks,
  };
}

/** A red-flag tap is a hit if the tactic was used in the current or previous scammer line. */
export function isFlagHit(tactic: Tactic, recentScammerTactics: Tactic[][]): boolean {
  return recentScammerTactics.slice(-2).some((ts) => ts.includes(tactic));
}

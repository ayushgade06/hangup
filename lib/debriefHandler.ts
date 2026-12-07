import "server-only";
import { DebriefOutputZ, DebriefRequestZ, staticDebrief, type DebriefOutput } from "@/lib/debrief";
import { getPublicScenario } from "@/lib/scenarios/public";
import { DEBRIEF_SCHEMA, DEBRIEF_SYSTEM } from "@/lib/prompts";
import { FallbackError, structuredCall } from "@/lib/claude";
import { filterOutput } from "@/lib/outputFilter";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { log, mockEnabled, readJson } from "@/lib/turnHandler";
import type { ScoreMetrics } from "@/lib/types";

export async function handleDebrief(req: Request): Promise<{ status: number; body: unknown }> {
  const t0 = Date.now();
  const raw = await readJson(req);
  if (!raw.ok) return raw.res;
  const parsed = DebriefRequestZ.safeParse(raw.data);
  if (!parsed.success) return { status: 400, body: { error: "invalid_request", details: parsed.error.issues.slice(0, 5) } };
  const r = parsed.data;
  const scenario = getPublicScenario(r.scenarioId);
  if (!scenario) return { status: 400, body: { error: "invalid_request", details: ["unknown scenarioId"] } };
  const rl = rateLimit("debrief:" + clientIp(req), 10);
  if (!rl.ok) return { status: 429, body: { error: "rate_limited", retryAfterSec: rl.retryAfterSec } };

  const fallback = staticDebrief(r.lang, r.metrics as ScoreMetrics, scenario.oneRule[r.lang]);
  let out: DebriefOutput;
  let reason: string | undefined;
  if (mockEnabled()) {
    out = { ...fallback, mode: "mock" };
  } else {
    try {
      const transcript = r.transcript
        .map((t, i) => `[${i}] ${t.role.toUpperCase()}: ${t.text}${t.tactics?.length ? `  (tactics: ${t.tactics.join(", ")})` : ""}${t.signals?.length ? `  (signals: ${t.signals.join(", ")})` : ""}`)
        .join("\n");
      const user = [
        `SCENARIO: ${scenario.title["en-IN"]} (${r.difficulty}). Mode: ${r.role === "helper" ? "the learner coached an AI grandmother (Nani) through the call" : "the learner took the call themselves"}.`,
        `OUTCOME (fixed, do not change): ${r.metrics.outcome}. Stars: ${r.metrics.stars}/3. Time on call: ${r.metrics.durationS}s. Tricks spotted: ${r.metrics.hits.length}/${r.metrics.tacticsUsed.length}. Safe moves: ${r.metrics.safeMoves.join(", ") || "none"}. Slips: ${r.metrics.leaks.join(", ") || "none"}.`,
        `THE ONE RULE for this scenario: ${scenario.oneRule["en-IN"]}`,
        `Write in ${r.lang === "hi-IN" ? "simple Hindi (Devanagari)" : "simple Indian English"}. headline ≤ 90 chars. didWell and nextTime: 1–3 items each. momentToRemember.turnIndex must be an index from the transcript, or null.`,
        `Learner text is redacted; tokens like [CODE] mean they typed a number that was blanked on their device.`,
        "",
        `TRANSCRIPT:\n${transcript}`,
      ].join("\n");
      const json = await structuredCall({ system: DEBRIEF_SYSTEM, user, schema: DEBRIEF_SCHEMA, effort: "medium", timeoutMs: 12_000, maxTokens: 3000 });
      const d = DebriefOutputZ.parse(json);
      out = {
        headline: filterOutput(d.headline),
        didWell: d.didWell.map(filterOutput),
        nextTime: d.nextTime.map(filterOutput),
        momentToRemember:
          d.momentToRemember && d.momentToRemember.turnIndex >= 0 && d.momentToRemember.turnIndex < r.transcript.length
            ? { turnIndex: d.momentToRemember.turnIndex, why: filterOutput(d.momentToRemember.why) }
            : null,
        mode: "ai",
      };
    } catch (e) {
      reason = e instanceof FallbackError ? e.reason : "invalid";
      out = fallback;
    }
  }
  log({ route: "debrief", status: 200, scenarioId: r.scenarioId, mode: out.mode, fallbackReason: reason, latencyMs: Date.now() - t0 });
  return { status: 200, body: out };
}

import "server-only";
import { z } from "zod";
import {
  HelperModelOutputZ,
  TurnModelOutputZ,
  TurnRequestZ,
  USER_SIGNALS,
  type Tactic,
  type TurnRequest,
  type TurnResponse,
  type UserSignal,
} from "@/lib/types";
import { getPublicScenario } from "@/lib/scenarios/public";
import { givesUpAt, nextScriptedTurn } from "@/lib/engine/scripted";
import { buildPrompt, HELPER_SCHEMA, TURN_SCHEMA, type TurnPlan } from "@/lib/prompts";
import { isResist } from "@/lib/signals";
import { FallbackError, structuredCall } from "@/lib/claude";
import { filterOutput } from "@/lib/outputFilter";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export const MAX_BODY = 32 * 1024;

/** Test fixtures: only when explicitly enabled and never on a Vercel deployment. Always labelled mode:"mock". */
export const mockEnabled = () => process.env.E2E_MOCK_AI === "1" && !process.env.VERCEL;

type Result = { status: number; body: unknown };

export async function readJson(req: Request): Promise<{ ok: true; data: unknown } | { ok: false; res: Result }> {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_BODY) return { ok: false, res: { status: 413, body: { error: "too_large" } } };
  const text = await req.text();
  if (text.length > MAX_BODY) return { ok: false, res: { status: 413, body: { error: "too_large" } } };
  try {
    return { ok: true, data: JSON.parse(text) };
  } catch {
    return { ok: false, res: { status: 400, body: { error: "invalid_request", details: ["body is not JSON"] } } };
  }
}

export function log(fields: Record<string, unknown>) {
  // Never log user or model text.
  console.log(JSON.stringify({ ts: new Date().toISOString(), ...fields }));
}

export async function handleTurn(req: Request): Promise<Result> {
  const t0 = Date.now();
  const raw = await readJson(req);
  if (!raw.ok) return raw.res;
  const parsed = TurnRequestZ.safeParse(raw.data);
  if (!parsed.success) return { status: 400, body: { error: "invalid_request", details: parsed.error.issues.slice(0, 5) } };
  const r = parsed.data;
  const scenario = getPublicScenario(r.scenarioId);
  if (!scenario) return { status: 400, body: { error: "invalid_request", details: ["unknown scenarioId"] } };
  if (r.stageIndex >= scenario.stages.length)
    return { status: 400, body: { error: "invalid_request", details: ["stageIndex out of range"] } };
  if (r.role === "helper" && !scenario.helper)
    return { status: 400, body: { error: "invalid_request", details: ["helper mode unavailable"] } };

  const limit = Number(process.env.RATE_LIMIT_PER_MIN || 30);
  const rl = rateLimit(clientIp(req), limit);
  if (!rl.ok) {
    log({ route: "turn", status: 429, scenarioId: r.scenarioId });
    return { status: 429, body: { error: "rate_limited", retryAfterSec: rl.retryAfterSec } };
  }

  const scripted = (reason: string): TurnResponse => {
    const resp = nextScriptedTurn(
      scenario,
      {
        difficulty: r.difficulty,
        lang: r.lang,
        stageIndex: r.stageIndex,
        resistanceCount: r.resistanceCount,
        usedLines: r.usedLines,
        hasUserTurn: r.history.some((h) => h.role === "user") || Boolean(r.userText),
      },
      r.clientSignals,
    );
    return { ...resp, fallbackReason: reason, latencyMs: Date.now() - t0 };
  };

  const plan = planTurn(r);
  let out: TurnResponse;
  try {
    const model = mockEnabled() ? mockModelOutput() : await callModel(r);
    out = postProcess(r, plan, model, mockEnabled() ? "mock" : "ai", Date.now() - t0);
  } catch (e) {
    const reason = e instanceof FallbackError ? e.reason : e instanceof z.ZodError ? "invalid" : "upstream";
    if (e instanceof z.ZodError) log({ route: "turn", evt: "invalid_output", paths: e.issues.map((i) => i.path.join(".") + ":" + i.code) });
    out = scripted(reason);
  }
  log({
    route: "turn",
    status: 200,
    scenarioId: r.scenarioId,
    difficulty: r.difficulty,
    role: r.role,
    lang: r.lang,
    mode: out.mode,
    fallbackReason: out.fallbackReason,
    latencyMs: out.latencyMs,
  });
  return { status: 200, body: out };

  async function callModel(req: TurnRequest) {
    const p = buildPrompt(scenario!, req, plan);
    const json = await structuredCall({
      system: p.system,
      user: p.user,
      schema: req.role === "helper" ? HELPER_SCHEMA : TURN_SCHEMA,
      effort: "low",
      timeoutMs: 8_000,
      maxTokens: 1200,
    });
    return req.role === "helper" ? HelperModelOutputZ.parse(json) : TurnModelOutputZ.parse(json);
  }

  function mockModelOutput() {
    const s = scripted("mock");
    return { say: s.say, tactics: s.tactics, pressure: s.pressure, userSignals: [] as UserSignal[], scammerGivesUp: s.scammerGivesUp };
  }
}

type ModelOut = z.infer<typeof TurnModelOutputZ> & { naniSays?: string; naniComplies?: boolean };

/**
 * The engine, not the model, decides the stage (and so the ground-truth tactic):
 * the learner went along → next stage; resisted → stay. Enough resistance → give up.
 */
export function planTurn(r: TurnRequest): TurnPlan {
  const scenario = getPublicScenario(r.scenarioId)!;
  const last = scenario.stages.length - 1;
  const hasUserTurn = Boolean(r.userText) || r.history.some((h) => h.role === "user");
  const resisted = Boolean(r.userText) && isResist(r.clientSignals);
  return {
    stageIndex: hasUserTurn && !resisted && r.userText ? Math.min(r.stageIndex + 1, last) : r.stageIndex,
    mustGiveUp: resisted && r.resistanceCount >= givesUpAt(scenario, r.difficulty),
    adviceGood: r.adviceGood,
  };
}

/** Trim to whole sentences within maxLen. */
export function trimSpeech(text: string, maxLen = 260): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= maxLen) return t;
  const parts = t.match(/[^.!?।]+[.!?।]+["”']?\s*/g) ?? [t];
  let out = "";
  for (const p of parts) {
    if ((out + p).length > maxLen) break;
    out += p;
  }
  return (out || t.slice(0, maxLen - 1) + "…").trim();
}

export function postProcess(r: TurnRequest, plan: TurnPlan, m: ModelOut, mode: "ai" | "mock", latencyMs: number): TurnResponse {
  const scenario = getPublicScenario(r.scenarioId)!;
  const stageIndex = plan.stageIndex;
  const stage = scenario.stages[stageIndex];
  const giveUp = plan.mustGiveUp;

  // Ground truth: the planned stage's primary tactic, plus at most 2 of the model's labels that the stage allows.
  const allowed = new Set<Tactic>([stage.primaryTactic, ...stage.allowedExtraTactics]);
  const extras = [...new Set(m.tactics)].filter((x) => x !== stage.primaryTactic && allowed.has(x)).slice(0, 2);
  const tactics: Tactic[] = giveUp ? [] : [stage.primaryTactic, ...extras];

  const userSignals = [
    ...new Set([...m.userSignals, ...r.clientSignals].filter((x) => (USER_SIGNALS as readonly string[]).includes(x))),
  ] as UserSignal[];

  const resp: TurnResponse = {
    say: filterOutput(trimSpeech(m.say)),
    tactics: giveUp ? [stage.primaryTactic] : tactics,
    stageIndex,
    pressure: giveUp ? 10 : Math.max(0, Math.min(100, Math.round(m.pressure))),
    userSignals,
    scammerGivesUp: giveUp,
    mode,
    latencyMs,
  };
  if (r.role === "helper") {
    resp.naniSays = filterOutput(trimSpeech(m.naniSays ?? ""));
    resp.naniComplies = r.adviceGood === undefined ? Boolean(m.naniComplies) : !r.adviceGood;
  }
  return resp;
}

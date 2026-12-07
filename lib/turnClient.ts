import type { PublicScenario, TurnRequest, TurnResponse } from "@/lib/types";
import { nextScriptedTurn } from "@/lib/engine/scripted";

export type TurnOutcome = { resp: TurnResponse; switchToScripted?: "rate_limited" | "disabled" | "network" };

// ponytail: one function with a scripted/ai switch, not a provider class hierarchy.
export async function getTurn(
  scenario: PublicScenario,
  req: TurnRequest & { adviceGood?: boolean },
  opts: { forceScripted: boolean; signal: AbortSignal },
): Promise<TurnOutcome> {
  const scripted = () =>
    nextScriptedTurn(
      scenario,
      {
        difficulty: req.difficulty,
        lang: req.lang,
        stageIndex: req.stageIndex,
        resistanceCount: req.resistanceCount,
        usedLines: req.usedLines,
        hasUserTurn: req.history.some((h) => h.role === "user") || Boolean(req.userText),
      },
      req.clientSignals,
    );

  if (opts.forceScripted) return { resp: scripted() };

  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 9_000);
  opts.signal.addEventListener("abort", () => ac.abort());
  try {
    const res = await fetch("/api/turn", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(req),
      signal: ac.signal,
    });
    if (res.status === 429) return { resp: scripted(), switchToScripted: "rate_limited" };
    if (!res.ok) return { resp: scripted(), switchToScripted: "network" };
    const body = (await res.json()) as TurnResponse;
    return { resp: body, switchToScripted: body.fallbackReason === "disabled" ? "disabled" : undefined };
  } catch (e) {
    if (opts.signal.aborted) throw e; // user hung up: caller ignores
    return { resp: scripted(), switchToScripted: navigator.onLine === false ? "network" : undefined };
  } finally {
    clearTimeout(timer);
  }
}

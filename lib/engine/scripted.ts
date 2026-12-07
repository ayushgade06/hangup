import type { Difficulty, Lang, PublicScenario, Tactic, TurnResponse, UserSignal } from "@/lib/types";
import { isResist } from "@/lib/signals";

export interface ScriptState {
  difficulty: Difficulty;
  lang: Lang;
  stageIndex: number;
  /** Resistances so far, INCLUDING the user turn being answered. */
  resistanceCount: number;
  usedLines: string[];
  /** false on the opening line (no user turn yet). */
  hasUserTurn: boolean;
}

function pick(lines: string[], used: string[]): string {
  return lines.find((l) => !used.includes(l)) ?? lines[used.length % lines.length];
}

export function givesUpAt(s: PublicScenario, d: Difficulty): number {
  return s.difficultyRules[d].givesUpAfterResistances ?? Infinity;
}

/** Deterministic scammer turn from the scenario's scripted lines. Used offline and as the AI fallback. */
export function nextScriptedTurn(
  s: PublicScenario,
  st: ScriptState,
  userSignals: UserSignal[],
): TurnResponse {
  const last = s.stages.length - 1;
  let stageIndex = Math.min(st.stageIndex, last);
  const resisted = isResist(userSignals);

  if (st.hasUserTurn && resisted && st.resistanceCount >= givesUpAt(s, st.difficulty)) {
    const say = pick(s.giveUpLines[st.lang], st.usedLines);
    return {
      say,
      tactics: [s.stages[stageIndex].primaryTactic],
      stageIndex,
      pressure: 10,
      userSignals,
      scammerGivesUp: true,
      mode: "scripted",
      latencyMs: 0,
    };
  }
  if (st.hasUserTurn && !resisted) stageIndex = Math.min(stageIndex + 1, last);

  const stage = s.stages[stageIndex];
  const say = pick(stage.fallbackLines[st.lang], st.usedLines);
  const pressure = Math.max(10, Math.min(100, 35 + stageIndex * 15 - st.resistanceCount * 8));
  const tactics: Tactic[] = [stage.primaryTactic];
  return { say, tactics, stageIndex, pressure, userSignals, scammerGivesUp: false, mode: "scripted", latencyMs: 0 };
}

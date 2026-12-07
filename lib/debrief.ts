import { z } from "zod";
import { DifficultyZ, LangZ, RoleZ, TacticZ, UserSignalZ, type Lang, type ScoreMetrics } from "@/lib/types";
import { SIGNAL_LABEL, TACTIC_LABEL } from "@/lib/i18n";

export const DebriefRequestZ = z.object({
  scenarioId: z.string().max(40),
  difficulty: DifficultyZ,
  lang: LangZ,
  role: RoleZ,
  transcript: z
    .array(
      z.object({
        role: z.enum(["scammer", "user", "nani", "system"]),
        text: z.string().max(400),
        tactics: z.array(TacticZ).optional(),
        signals: z.array(UserSignalZ).optional(),
      }),
    )
    .max(60),
  metrics: z.object({
    outcome: z.enum(["SAFE", "CLOSE_CALL", "SCAMMED"]),
    stars: z.number().int().min(0).max(3),
    durationS: z.number(),
    turns: z.number(),
    tacticsUsed: z.array(TacticZ),
    hits: z.array(TacticZ),
    falseFlags: z.number(),
    spottedPct: z.number(),
    safeMoves: z.array(UserSignalZ),
    leaks: z.array(UserSignalZ),
  }),
});
export type DebriefRequest = z.infer<typeof DebriefRequestZ>;

export const DebriefOutputZ = z.object({
  headline: z.string().min(1).max(160),
  didWell: z.array(z.string().max(200)).max(3),
  nextTime: z.array(z.string().max(200)).max(3),
  momentToRemember: z.object({ turnIndex: z.number().int(), why: z.string().max(240) }).nullable(),
});
export type DebriefOutput = z.infer<typeof DebriefOutputZ> & { mode: "ai" | "static" | "mock" };

/** Deterministic coaching notes used when AI coaching is unavailable. */
export function staticDebrief(lang: Lang, m: ScoreMetrics, oneRule: string): DebriefOutput {
  const L = SIGNAL_LABEL[lang];
  const T = TACTIC_LABEL[lang];
  const hi = lang === "hi-IN";
  const didWell = m.safeMoves.slice(0, 3).map((s) => L[s] ?? s);
  if (m.hits.length) didWell.push((hi ? "पहचानी: " : "You spotted: ") + m.hits.map((x) => T[x]).join(", "));
  const nextTime: string[] = [];
  m.leaks.forEach((l) => nextTime.push(hi ? `${L[l]} — असली कॉल में यह कभी न करें।` : `${L[l]} — never do this on a real call.`));
  const missed = m.tacticsUsed.filter((x) => !m.hits.includes(x));
  if (missed.length) nextTime.push((hi ? "इन्हें पहचानने की कोशिश करें: " : "Watch for: ") + missed.slice(0, 3).map((x) => T[x]).join(", "));
  if (!m.safeMoves.includes("HUNG_UP") && !m.safeMoves.includes("VERIFY_CALLBACK"))
    nextTime.push(hi ? "आप कभी भी फ़ोन काट सकते हैं। यह रूखापन नहीं, समझदारी है।" : "You can hang up at any moment. It isn't rude, it's smart.");
  const headline =
    m.outcome === "SAFE"
      ? hi ? "आपने ठग को हरा दिया।" : "You beat the scammer."
      : m.outcome === "CLOSE_CALL"
        ? hi ? "आप बच निकले, पर कुछ फिसला।" : "You got out, but something slipped."
        : hi ? "इस बार ठग जीता। इसीलिए हम अभ्यास करते हैं।" : "The scammer won this time. That's why we practise.";
  return {
    headline,
    didWell: didWell.slice(0, 3),
    nextTime: (nextTime.length ? nextTime : [oneRule]).slice(0, 3),
    momentToRemember: null,
    mode: "static",
  };
}

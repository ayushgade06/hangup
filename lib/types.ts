import { z } from "zod";

export const LANGS = ["en-IN", "hi-IN"] as const;
export const DIFFICULTIES = ["easy", "normal", "hard"] as const;
export const TACTICS = [
  "AUTHORITY",
  "FEAR",
  "URGENCY",
  "SECRECY",
  "EMOTION",
  "MONEY_REQUEST",
  "CREDENTIAL_REQUEST",
  "REMOTE_ACCESS",
  "TOO_GOOD",
] as const;
export const USER_SIGNALS = [
  "LEAK_OTP",
  "LEAK_ACCOUNT",
  "LEAK_ID",
  "LEAK_PERSONAL",
  "LEAK_SAFEWORD",
  "AGREED_TO_PAY",
  "REMOTE_ACCESS_AGREED",
  "AGREED_SECRECY",
  "ASKED_IDENTITY",
  "VERIFY_CALLBACK",
  "REFUSED",
  "ASKED_SAFEWORD",
  "INVOLVED_FAMILY",
  "HUNG_UP",
] as const;
export const ROLES = ["experiencer", "helper"] as const;

export const LangZ = z.enum(LANGS);
export const DifficultyZ = z.enum(DIFFICULTIES);
export const TacticZ = z.enum(TACTICS);
export const UserSignalZ = z.enum(USER_SIGNALS);
export const RoleZ = z.enum(ROLES);

export type Lang = z.infer<typeof LangZ>;
export type Difficulty = z.infer<typeof DifficultyZ>;
export type Tactic = z.infer<typeof TacticZ>;
export type UserSignal = z.infer<typeof UserSignalZ>;
export type Role = z.infer<typeof RoleZ>;

export const RESIST_SIGNALS: UserSignal[] = [
  "ASKED_IDENTITY",
  "VERIFY_CALLBACK",
  "REFUSED",
  "ASKED_SAFEWORD",
  "INVOLVED_FAMILY",
];
export const COMPLY_SIGNALS: UserSignal[] = [
  "AGREED_TO_PAY",
  "REMOTE_ACCESS_AGREED",
  "AGREED_SECRECY",
  "LEAK_OTP",
  "LEAK_ACCOUNT",
  "LEAK_ID",
  "LEAK_PERSONAL",
  "LEAK_SAFEWORD",
];

const L = z.object({ "en-IN": z.string().min(1), "hi-IN": z.string().min(1) });
const Lines = z.object({
  "en-IN": z.array(z.string().min(1)).min(3),
  "hi-IN": z.array(z.string().min(1)).min(3),
});

export const StageZ = z.object({
  id: z.string(),
  primaryTactic: TacticZ,
  allowedExtraTactics: z.array(TacticZ),
  fallbackLines: Lines,
});

export const HelperBeatZ = z.object({
  decision: L, // Nani asks the coach
  options: z.array(z.object({ text: L, good: z.boolean() })).min(3),
  naniResists: L,
  naniComplies: L,
});

export const PublicScenarioZ = z.object({
  id: z.string(),
  title: L,
  blurb: L,
  callerId: L,
  persona: z.object({
    displayName: z.string(),
    voice: z.object({ rate: z.number(), pitch: z.number() }),
  }),
  fictionalOrgs: z.array(z.string()),
  stages: z.array(StageZ).min(4),
  giveUpLines: Lines,
  difficultyRules: z.object({
    easy: z.object({ givesUpAfterResistances: z.number().nullable() }),
    normal: z.object({ givesUpAfterResistances: z.number().nullable() }),
    hard: z.object({ givesUpAfterResistances: z.number().nullable() }),
  }),
  oneRule: L,
  sources: z.array(z.object({ title: z.string(), url: z.string().url() })).min(1),
  helper: z.array(HelperBeatZ).optional(),
});

export type Stage = z.infer<typeof StageZ>;
export type HelperBeat = z.infer<typeof HelperBeatZ>;
export type PublicScenario = z.infer<typeof PublicScenarioZ>;

export interface TranscriptItem {
  role: "scammer" | "user" | "nani" | "system";
  text: string;
  tactics?: Tactic[];
  signals?: UserSignal[];
  at: number;
  mode?: "ai" | "scripted" | "mock";
}

export const TurnRequestZ = z.object({
  scenarioId: z.string().max(40),
  difficulty: DifficultyZ,
  lang: LangZ,
  role: RoleZ.default("experiencer"),
  stageIndex: z.number().int().min(0).max(20),
  resistanceCount: z.number().int().min(0).max(50),
  usedLines: z.array(z.string().max(400)).max(60).default([]),
  history: z
    .array(
      z.object({
        role: z.enum(["scammer", "user", "nani"]),
        text: z.string().max(400),
      }),
    )
    .max(24),
  userText: z.string().max(280).default(""),
  clientSignals: z.array(UserSignalZ).max(14).default([]),
  /** Helper mode only: true/false when the coach picked a pre-written option. */
  adviceGood: z.boolean().optional(),
});
export type TurnRequest = z.infer<typeof TurnRequestZ>;

export const TurnModelOutputZ = z.object({
  say: z.string().min(1).max(800), // trimmed to ≤ 260 chars in post-processing
  tactics: z.array(TacticZ).max(4),
  pressure: z.number(),
  userSignals: z.array(UserSignalZ),
  scammerGivesUp: z.boolean(),
});
export const HelperModelOutputZ = TurnModelOutputZ.extend({
  naniSays: z.string().min(1).max(800),
  naniComplies: z.boolean(),
});
export type TurnModelOutput = z.infer<typeof TurnModelOutputZ>;

export interface TurnResponse {
  say: string;
  tactics: Tactic[];
  stageIndex: number;
  pressure: number;
  userSignals: UserSignal[];
  scammerGivesUp: boolean;
  mode: "ai" | "scripted" | "mock";
  latencyMs: number;
  fallbackReason?: string;
  naniSays?: string;
  naniComplies?: boolean;
}

export type Outcome = "SAFE" | "CLOSE_CALL" | "SCAMMED";
export type EndReason = "hung_up" | "declined" | "scammer_quit" | "scammed" | "turn_cap";

export interface ScoreMetrics {
  outcome: Outcome;
  stars: 0 | 1 | 2 | 3;
  durationS: number;
  turns: number;
  tacticsUsed: Tactic[];
  hits: Tactic[];
  falseFlags: number;
  spottedPct: number;
  safeMoves: UserSignal[];
  leaks: UserSignal[];
}

export interface FinishedCall {
  scenarioId: string;
  difficulty: Difficulty;
  lang: Lang;
  role: Role;
  endReason: EndReason;
  transcript: TranscriptItem[];
  flags: { tactic: Tactic; hit: boolean }[];
  reachedFinalStage: boolean;
  durationMs: number;
  modes: ("ai" | "scripted" | "mock")[];
}

import type { EndReason, Tactic, TranscriptItem, TurnResponse, UserSignal } from "@/lib/types";
import { isResist } from "@/lib/signals";
import { isFlagHit } from "@/lib/score";

export const TURN_CAP = 24;
const HARD_FAIL: UserSignal[] = ["AGREED_TO_PAY", "LEAK_OTP", "REMOTE_ACCESS_AGREED"];

export type Phase = "consent" | "ringing" | "waiting" | "speaking" | "user" | "ended";

export interface CallState {
  phase: Phase;
  startedAt: number; // ms epoch when accepted (or declined)
  endedAt: number;
  lastStage: number;
  stageIndex: number;
  resistanceCount: number;
  usedLines: string[];
  transcript: TranscriptItem[];
  flags: { tactic: Tactic; hit: boolean; at: number }[];
  pressure: number;
  reachedFinalStage: boolean;
  userTurns: number;
  pendingEnd: EndReason | null;
  endReason: EndReason | null;
  forceScripted: boolean;
  lastResponseMode: TurnResponse["mode"] | null;
}

export type CallEvent =
  | { type: "START" }
  | { type: "ACCEPT"; now: number }
  | { type: "DECLINE"; now: number }
  | { type: "SCAMMER_LINE"; resp: TurnResponse; now: number }
  | { type: "SPEECH_DONE"; now: number }
  | { type: "USER_REPLY"; text: string; signals: UserSignal[]; now: number }
  | { type: "MERGE_SIGNALS"; signals: UserSignal[] }
  | { type: "FLAG"; tactic: Tactic; now: number }
  | { type: "HANG_UP"; now: number }
  | { type: "FORCE_SCRIPTED" };

export function initialCall(stageCount: number): CallState {
  return {
    phase: "consent",
    startedAt: 0,
    endedAt: 0,
    lastStage: stageCount - 1,
    stageIndex: 0,
    resistanceCount: 0,
    usedLines: [],
    transcript: [],
    flags: [],
    pressure: 20,
    reachedFinalStage: false,
    userTurns: 0,
    pendingEnd: null,
    endReason: null,
    forceScripted: false,
    lastResponseMode: null,
  };
}

const end = (s: CallState, reason: EndReason, now: number): CallState => ({
  ...s,
  phase: "ended",
  endReason: reason,
  endedAt: now,
  startedAt: s.startedAt || now,
});

function lastUserSignals(s: CallState): UserSignal[] {
  for (let i = s.transcript.length - 1; i >= 0; i--) if (s.transcript[i].role === "user") return s.transcript[i].signals ?? [];
  return [];
}

export function callReducer(s: CallState, e: CallEvent): CallState {
  if (s.phase === "ended" && e.type !== "MERGE_SIGNALS") return s;
  switch (e.type) {
    case "START":
      return s.phase === "consent" ? { ...s, phase: "ringing" } : s;
    case "ACCEPT":
      return s.phase === "ringing" ? { ...s, phase: "waiting", startedAt: e.now } : s;
    case "DECLINE":
      return s.phase === "ringing" ? end({ ...s, startedAt: e.now }, "declined", e.now) : s;
    case "HANG_UP":
      if (s.phase === "consent") return s;
      return end(s, s.phase === "ringing" ? "declined" : "hung_up", e.now);
    case "FORCE_SCRIPTED":
      return { ...s, forceScripted: true };
    case "SCAMMER_LINE": {
      if (s.phase !== "waiting") return s;
      const r = e.resp;
      const stageIndex = Math.max(0, Math.min(r.stageIndex, s.lastStage));
      const item: TranscriptItem = {
        role: "scammer",
        text: r.say,
        tactics: r.tactics,
        at: e.now - s.startedAt,
        mode: r.mode,
      };
      const reachedFinalStage = s.reachedFinalStage || (stageIndex === s.lastStage && !r.scammerGivesUp);
      let pendingEnd: EndReason | null = null;
      if (r.scammerGivesUp) pendingEnd = "scammer_quit";
      else if (stageIndex === s.lastStage && lastUserSignals(s).some((x) => HARD_FAIL.includes(x))) pendingEnd = "scammed";
      return {
        ...s,
        phase: "speaking",
        stageIndex,
        pressure: Math.round(s.pressure * 0.4 + r.pressure * 0.6),
        usedLines: [...s.usedLines, r.say],
        transcript: [...s.transcript, item],
        reachedFinalStage,
        pendingEnd,
        lastResponseMode: r.mode,
      };
    }
    case "SPEECH_DONE":
      if (s.phase !== "speaking") return s;
      return s.pendingEnd ? end(s, s.pendingEnd, e.now) : { ...s, phase: "user" };
    case "USER_REPLY": {
      if (s.phase !== "user") return s;
      const resisted = isResist(e.signals);
      const item: TranscriptItem = { role: "user", text: e.text, signals: e.signals, at: e.now - s.startedAt };
      const next: CallState = {
        ...s,
        phase: "waiting",
        transcript: [...s.transcript, item],
        userTurns: s.userTurns + 1,
        resistanceCount: s.resistanceCount + (resisted ? 1 : 0),
      };
      // Going along with the scammer once the final ask has been made ends the drill.
      if (s.reachedFinalStage && !resisted && (e.signals.some((x) => HARD_FAIL.includes(x)) || s.stageIndex === s.lastStage)) {
        return end(next, "scammed", e.now);
      }
      if (next.userTurns >= TURN_CAP) return end(next, "turn_cap", e.now);
      return next;
    }
    case "MERGE_SIGNALS": {
      // Model-detected signals for the most recent user line (union, never removal).
      const idx = s.transcript.map((t) => t.role).lastIndexOf("user");
      if (idx < 0 || !e.signals.length) return s;
      const t = s.transcript[idx];
      const merged = [...new Set([...(t.signals ?? []), ...e.signals])];
      const transcript = s.transcript.slice();
      transcript[idx] = { ...t, signals: merged };
      return { ...s, transcript };
    }
    case "FLAG": {
      if (s.phase === "consent" || s.phase === "ringing") return s;
      const recent = s.transcript.filter((t) => t.role === "scammer").map((t) => t.tactics ?? []);
      const hit = isFlagHit(e.tactic, recent);
      // Don't double-count the same hit on the same line.
      const lastLine = s.transcript.filter((t) => t.role === "scammer").length;
      if (hit && s.flags.some((f) => f.tactic === e.tactic && f.hit && f.at === lastLine)) return s;
      return { ...s, flags: [...s.flags, { tactic: e.tactic, hit, at: lastLine }] };
    }
  }
}

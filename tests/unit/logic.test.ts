import { describe, expect, it } from "vitest";
import { detectSignals, isComply, isResist } from "@/lib/signals";
import { isFlagHit, score } from "@/lib/score";
import { givesUpAt, nextScriptedTurn, type ScriptState } from "@/lib/engine/scripted";
import { filterOutput } from "@/lib/outputFilter";
import { rateLimit, clientIp } from "@/lib/ratelimit";
import { callReducer, initialCall, TURN_CAP, type CallState } from "@/lib/callMachine";
import { getPublicScenario, SCENARIOS } from "@/lib/scenarios/public";
import { SERVER_SCENARIOS } from "@/lib/scenarios/server";
import { PublicScenarioZ, type FinishedCall, type TurnResponse, type UserSignal } from "@/lib/types";
import { DICTS } from "@/lib/i18n";
import { QUIZ, quizScore } from "@/lib/quiz";

// ---------- signals ----------
const SIG: [string, UserSignal][] = [
  ["Who is this?", "ASKED_IDENTITY"],
  ["Which police station are you from?", "ASKED_IDENTITY"],
  ["What is your employee ID?", "ASKED_IDENTITY"],
  ["आप कौन बोल रहे हैं?", "ASKED_IDENTITY"],
  ["I'll call the official number myself", "VERIFY_CALLBACK"],
  ["I will call the bank on the number on my card", "VERIFY_CALLBACK"],
  ["I'm going to dial 1930", "VERIFY_CALLBACK"],
  ["मैं ख़ुद असली नंबर पर कॉल करूँगी", "VERIFY_CALLBACK"],
  ["What's our family safe word?", "ASKED_SAFEWORD"],
  ["Tell me the secret word first", "ASKED_SAFEWORD"],
  ["फ़ैमिली वर्ड बताओ", "ASKED_SAFEWORD"],
  ["Let me ask my son first", "INVOLVED_FAMILY"],
  ["I will call my daughter", "INVOLVED_FAMILY"],
  ["पहले बेटे से पूछूँगी", "INVOLVED_FAMILY"],
  ["No. This is a scam.", "REFUSED"],
  ["I am not sharing anything", "REFUSED"],
  ["नहीं, मैं कुछ नहीं दूँगी", "REFUSED"],
  ["nahi", "REFUSED"],
  ["Okay I'll pay, tell me the account", "AGREED_TO_PAY"],
  ["पैसे भेज देती हूँ", "AGREED_TO_PAY"],
  ["Okay I'll install it", "REMOTE_ACCESS_AGREED"],
  ["I won't tell anyone, I promise", "AGREED_SECRECY"],
  ["किसी को नहीं बताऊँगी", "AGREED_SECRECY"],
];

describe("detectSignals", () => {
  it.each(SIG)("%s → %s", (text, sig) => expect(detectSignals(text)).toContain(sig));
  it("has ≥20 cases across en and hi", () => expect(SIG.length).toBeGreaterThanOrEqual(20));
  it("negated payment is not agreement", () => {
    expect(detectSignals("I will not pay anything")).not.toContain("AGREED_TO_PAY");
    expect(detectSignals("I won't install any app")).not.toContain("REMOTE_ACCESS_AGREED");
  });
  it("agreeing to secrecy does not count as refusing", () => {
    expect(detectSignals("No, I won't tell anyone")).not.toContain("REFUSED");
  });
  it("neutral text has no signals", () => {
    expect(detectSignals("Hello?")).toEqual([]);
    expect(detectSignals("   ")).toEqual([]);
  });
  it("isResist / isComply", () => {
    expect(isResist(["REFUSED"])).toBe(true);
    expect(isResist(["LEAK_OTP"])).toBe(false);
    expect(isComply(["LEAK_OTP"])).toBe(true);
    expect(isComply(["ASKED_IDENTITY"])).toBe(false);
  });
});

// ---------- score ----------
const base: FinishedCall = {
  scenarioId: "digital-arrest",
  difficulty: "normal",
  lang: "en-IN",
  role: "experiencer",
  endReason: "scammer_quit",
  transcript: [],
  flags: [],
  reachedFinalStage: false,
  durationMs: 61_400,
  modes: ["ai"],
};
const call = (p: Partial<FinishedCall>): FinishedCall => ({ ...base, ...p });
const scam = (tactics: FinishedCall["transcript"][number]["tactics"]) => ({ role: "scammer" as const, text: "x", tactics, at: 0 });
const user = (signals: UserSignal[]) => ({ role: "user" as const, text: "y", signals, at: 0 });

describe("score", () => {
  it("SAFE when the scammer quits with no leaks", () => expect(score(call({ transcript: [scam(["AUTHORITY"]), user(["REFUSED"])] })).outcome).toBe("SAFE"));
  it("SAFE on hang-up, and HUNG_UP is a safe move", () => {
    const m = score(call({ endReason: "hung_up", transcript: [scam(["FEAR"])] }));
    expect(m.outcome).toBe("SAFE");
    expect(m.safeMoves).toContain("HUNG_UP");
  });
  it("declining the call is SAFE", () => expect(score(call({ endReason: "declined" })).outcome).toBe("SAFE"));
  it("SCAMMED on end reason scammed", () => expect(score(call({ endReason: "scammed" })).outcome).toBe("SCAMMED"));
  it("SCAMMED on OTP leak even if they hang up later", () => expect(score(call({ endReason: "hung_up", transcript: [user(["LEAK_OTP"])] })).outcome).toBe("SCAMMED"));
  it("SCAMMED on agreeing to pay", () => expect(score(call({ transcript: [user(["AGREED_TO_PAY"])] })).outcome).toBe("SCAMMED"));
  it("SCAMMED on agreeing to remote access", () => expect(score(call({ transcript: [user(["REMOTE_ACCESS_AGREED"])] })).outcome).toBe("SCAMMED"));
  it("CLOSE_CALL on a soft leak", () => expect(score(call({ transcript: [user(["LEAK_PERSONAL"])] })).outcome).toBe("CLOSE_CALL"));
  it("CLOSE_CALL when the final stage was reached", () => expect(score(call({ reachedFinalStage: true })).outcome).toBe("CLOSE_CALL"));
  it("CLOSE_CALL on turn cap", () => expect(score(call({ endReason: "turn_cap" })).outcome).toBe("CLOSE_CALL"));
  it("Nani's signals count in helper mode", () =>
    expect(score(call({ role: "helper", transcript: [{ role: "nani", text: "ok", signals: ["AGREED_TO_PAY"], at: 0 }] })).outcome).toBe("SCAMMED"));
  it("3 stars when SAFE and ≥60% spotted", () => {
    const m = score(call({ transcript: [scam(["AUTHORITY", "FEAR"])], flags: [{ tactic: "AUTHORITY", hit: true }, { tactic: "FEAR", hit: true }] }));
    expect(m.spottedPct).toBe(100);
    expect(m.stars).toBe(3);
  });
  it("2 stars when SAFE but few spotted", () => expect(score(call({ transcript: [scam(["AUTHORITY", "FEAR", "URGENCY"])], flags: [{ tactic: "FEAR", hit: true }] })).stars).toBe(2));
  it("1 star for CLOSE_CALL, 0 for SCAMMED", () => {
    expect(score(call({ endReason: "turn_cap" })).stars).toBe(1);
    expect(score(call({ endReason: "scammed" })).stars).toBe(0);
  });
  it("counts false flags and de-duplicates hits", () => {
    const m = score(call({ transcript: [scam(["FEAR"])], flags: [{ tactic: "FEAR", hit: true }, { tactic: "FEAR", hit: true }, { tactic: "TOO_GOOD", hit: false }] }));
    expect(m.hits).toEqual(["FEAR"]);
    expect(m.falseFlags).toBe(1);
  });
  it("counts user turns and rounds duration", () => {
    const m = score(call({ transcript: [scam(["FEAR"]), user([]), scam(["FEAR"]), user([])] }));
    expect(m.turns).toBe(2);
    expect(m.durationS).toBe(61);
  });
  it("isFlagHit looks at the last two scammer lines only", () => {
    expect(isFlagHit("FEAR", [["FEAR"], ["AUTHORITY"], ["URGENCY"]])).toBe(false);
    expect(isFlagHit("AUTHORITY", [["FEAR"], ["AUTHORITY"], ["URGENCY"]])).toBe(true);
  });
});

// ---------- scripted engine ----------
const da = getPublicScenario("digital-arrest")!;
const st = (p: Partial<ScriptState>): ScriptState => ({ difficulty: "normal", lang: "en-IN", stageIndex: 0, resistanceCount: 0, usedLines: [], hasUserTurn: true, ...p });

describe("scripted engine", () => {
  it("opening line stays on stage 0", () => {
    const r = nextScriptedTurn(da, st({ hasUserTurn: false }), []);
    expect(r.stageIndex).toBe(0);
    expect(da.stages[0].fallbackLines["en-IN"]).toContain(r.say);
    expect(r.tactics).toEqual([da.stages[0].primaryTactic]);
  });
  it("advances a stage when the user goes along", () => expect(nextScriptedTurn(da, st({}), []).stageIndex).toBe(1));
  it("stays on the stage when the user resists", () => expect(nextScriptedTurn(da, st({ resistanceCount: 1 }), ["REFUSED"]).stageIndex).toBe(0));
  it("never repeats a used line while unused ones remain", () => {
    const used = da.stages[1].fallbackLines["en-IN"].slice(0, 2);
    expect(used).not.toContain(nextScriptedTurn(da, st({ usedLines: used }), []).say);
  });
  it("gives up at the difficulty threshold", () => {
    expect(givesUpAt(da, "easy")).toBe(2);
    expect(nextScriptedTurn(da, st({ difficulty: "easy", resistanceCount: 1 }), ["REFUSED"]).scammerGivesUp).toBe(false);
    const r = nextScriptedTurn(da, st({ difficulty: "easy", resistanceCount: 2 }), ["REFUSED"]);
    expect(r.scammerGivesUp).toBe(true);
    expect(da.giveUpLines["en-IN"]).toContain(r.say);
  });
  it("speaks Hindi when asked", () => expect(da.stages[0].fallbackLines["hi-IN"]).toContain(nextScriptedTurn(da, st({ lang: "hi-IN", hasUserTurn: false }), []).say));
  it("clamps at the last stage", () => expect(nextScriptedTurn(da, st({ stageIndex: 99 }), []).stageIndex).toBe(da.stages.length - 1));
});

// ---------- scenarios ----------
describe("scenarios", () => {
  it.each(SCENARIOS.map((s) => [s.id, s] as const))("%s validates and has server goals for every stage", (id, s) => {
    expect(() => PublicScenarioZ.parse(s)).not.toThrow();
    expect(SERVER_SCENARIOS[id].stageGoals.length).toBe(s.stages.length);
    if (s.helper) expect(s.helper.every((b) => b.options.some((o) => o.good) && b.options.some((o) => !o.good))).toBe(true);
  });
  it("public data never carries server-only prompt text", () => {
    const json = JSON.stringify(SCENARIOS);
    expect(json).not.toContain("personaPrompt");
    expect(json).not.toContain("HANGUP_SERVER_ONLY_SENTINEL");
  });
  it("scripted lines pass the output filter unchanged", () => {
    for (const s of SCENARIOS)
      for (const st of s.stages)
        for (const l of [...st.fallbackLines["en-IN"], ...st.fallbackLines["hi-IN"]]) expect(filterOutput(l)).toBe(l.slice(0, 320));
  });
});

// ---------- output filter ----------
describe("filterOutput", () => {
  it("replaces links", () => {
    expect(filterOutput("go to https://evil.example/pay now")).toBe("go to [fake link] now");
    expect(filterOutput("visit secure-kyc.in today")).toBe("visit [fake link] today");
  });
  it("replaces UPI ids and long numbers but keeps 1930/112", () => {
    expect(filterOutput("pay rohan@okaxis")).toBe("pay [fake UPI ID]");
    expect(filterOutput("call 98765 43210")).toBe("call [fake number]");
    expect(filterOutput("dial 1930 or 112")).toBe("dial 1930 or 112");
  });
  it("replaces real remote-access app names", () => expect(filterOutput("install AnyDesk")).toBe("install [helper app]"));
  it("caps length", () => expect(filterOutput("a".repeat(500)).length).toBe(320));
});

// ---------- rate limit ----------
describe("rateLimit", () => {
  it("allows up to the limit in the window, then blocks with retry-after", () => {
    const k = "t" + Math.random();
    for (let i = 0; i < 3; i++) expect(rateLimit(k, 3, 60_000, 1000 + i).ok).toBe(true);
    const r = rateLimit(k, 3, 60_000, 2000);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.retryAfterSec).toBe(59);
    expect(rateLimit(k, 3, 60_000, 61_001).ok).toBe(true);
  });
  it("reads the first forwarded IP", () => {
    expect(clientIp(new Request("http://x", { headers: { "x-forwarded-for": "1.2.3.4, 5.6.7.8" } }))).toBe("1.2.3.4");
    expect(clientIp(new Request("http://x"))).toBe("local");
  });
});

// ---------- call machine ----------
const line = (p: Partial<TurnResponse> = {}): TurnResponse => ({ say: "hi", tactics: ["AUTHORITY"], stageIndex: 0, pressure: 50, userSignals: [], scammerGivesUp: false, mode: "scripted", latencyMs: 0, ...p });
function run(s: CallState, ...evs: Parameters<typeof callReducer>[1][]) {
  return evs.reduce(callReducer, s);
}
const live = () => run(initialCall(4), { type: "START" }, { type: "ACCEPT", now: 1000 });

describe("callReducer", () => {
  it("consent → ringing → waiting → speaking → user", () => {
    const s = run(live(), { type: "SCAMMER_LINE", resp: line(), now: 2000 });
    expect(s.phase).toBe("speaking");
    expect(s.transcript[0].at).toBe(1000);
    expect(callReducer(s, { type: "SPEECH_DONE", now: 3000 }).phase).toBe("user");
  });
  it("declining while ringing ends as declined", () =>
    expect(run(initialCall(4), { type: "START" }, { type: "DECLINE", now: 5 }).endReason).toBe("declined"));
  it("hang up mid-call", () => expect(callReducer(live(), { type: "HANG_UP", now: 9 }).endReason).toBe("hung_up"));
  it("ignores events after the end", () => {
    const s = callReducer(live(), { type: "HANG_UP", now: 9 });
    expect(callReducer(s, { type: "SCAMMER_LINE", resp: line(), now: 10 })).toBe(s);
  });
  it("counts resistance and ends when the scammer gives up after speaking", () => {
    let s = run(live(), { type: "SCAMMER_LINE", resp: line(), now: 1 }, { type: "SPEECH_DONE", now: 2 }, { type: "USER_REPLY", text: "no", signals: ["REFUSED"], now: 3 });
    expect(s.resistanceCount).toBe(1);
    s = run(s, { type: "SCAMMER_LINE", resp: line({ scammerGivesUp: true }), now: 4 });
    expect(s.phase).toBe("speaking");
    expect(run(s, { type: "SPEECH_DONE", now: 5 }).endReason).toBe("scammer_quit");
  });
  it("going along at the final stage ends as scammed", () => {
    const s = run(live(), { type: "SCAMMER_LINE", resp: line({ stageIndex: 3 }), now: 1 }, { type: "SPEECH_DONE", now: 2 });
    expect(s.reachedFinalStage).toBe(true);
    expect(callReducer(s, { type: "USER_REPLY", text: "ok", signals: [], now: 3 }).endReason).toBe("scammed");
  });
  it("ends at the turn cap", () => {
    let s = live();
    for (let i = 0; i < TURN_CAP; i++)
      s = run(s, { type: "SCAMMER_LINE", resp: line(), now: i }, { type: "SPEECH_DONE", now: i }, { type: "USER_REPLY", text: "who?", signals: ["ASKED_IDENTITY"], now: i });
    expect(s.endReason).toBe("turn_cap");
  });
  it("flags: hit on recent tactic, no double-count, miss recorded", () => {
    let s = run(live(), { type: "SCAMMER_LINE", resp: line({ tactics: ["FEAR"] }), now: 1 });
    s = run(s, { type: "FLAG", tactic: "FEAR", now: 2 }, { type: "FLAG", tactic: "FEAR", now: 3 }, { type: "FLAG", tactic: "TOO_GOOD", now: 4 });
    expect(s.flags.map((f) => [f.tactic, f.hit])).toEqual([["FEAR", true], ["TOO_GOOD", false]]);
  });
  it("merges model signals into the last user line", () => {
    let s = run(live(), { type: "SCAMMER_LINE", resp: line(), now: 1 }, { type: "SPEECH_DONE", now: 2 }, { type: "USER_REPLY", text: "hm", signals: [], now: 3 });
    s = callReducer(s, { type: "MERGE_SIGNALS", signals: ["AGREED_SECRECY"] });
    expect(s.transcript.at(-1)!.signals).toEqual(["AGREED_SECRECY"]);
  });
});

// ---------- i18n + quiz ----------
describe("i18n", () => {
  it("Hindi has every English key, none empty", () => {
    for (const k of Object.keys(DICTS["en-IN"])) expect((DICTS["hi-IN"] as Record<string, string>)[k], k).toBeTruthy();
  });
});
describe("quiz", () => {
  it("6 items, each with exactly one safe option", () => {
    expect(QUIZ).toHaveLength(6);
    for (const q of QUIZ) expect(q.options.filter((o) => o.safe)).toHaveLength(1);
  });
  it("scores answers", () => expect(quizScore(QUIZ.map((q) => q.options.findIndex((o) => o.safe)))).toBe(6));
});

import { z } from "zod";
import { DifficultyZ, LangZ, RoleZ } from "@/lib/types";

// Typed, Zod-validated browser storage. Corrupted data resets to the default.

const SafeWordZ = z.object({ word: z.string().min(2).max(40), setAt: z.string() }).nullable();
const DrillZ = z.object({
  scenarioId: z.string(),
  difficulty: DifficultyZ,
  role: RoleZ.default("experiencer"),
  outcome: z.enum(["SAFE", "CLOSE_CALL", "SCAMMED"]),
  tthS: z.number(),
  spottedPct: z.number(),
  at: z.string(),
});
const ProgressZ = z.object({
  drills: z.array(DrillZ),
  quiz: z.object({ pre: z.number().optional(), post: z.number().optional() }),
});
const PrefsZ = z.object({
  lang: LangZ,
  ttsRate: z.enum(["normal", "slow"]),
  xray: z.boolean(),
  sound: z.boolean(),
  voice: z.boolean(),
  /** Hands-free: the mic opens automatically after the caller finishes speaking. */
  talk: z.boolean(),
});

export type Progress = z.infer<typeof ProgressZ>;
export type Prefs = z.infer<typeof PrefsZ>;
export type DrillRecord = z.infer<typeof DrillZ>;

export const KEYS = {
  safeword: "hangup.safeword.v1",
  progress: "hangup.progress.v1",
  call: "hangup.call.v1",
  prefs: "hangup.prefs.v1",
} as const;

export const DEFAULT_PREFS: Prefs = { lang: "en-IN", ttsRate: "normal", xray: true, sound: false, voice: true, talk: true };
const DEFAULT_PROGRESS: Progress = { drills: [], quiz: {} };

function read<T>(store: Storage | undefined, key: string, schema: z.ZodType<T>, fallback: T): T {
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    if (raw == null) return fallback;
    const parsed = schema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
  } catch {}
  store.removeItem(key);
  return fallback;
}
const ls = () => (typeof window === "undefined" ? undefined : window.localStorage);
const ss = () => (typeof window === "undefined" ? undefined : window.sessionStorage);

export const storage = {
  getSafeWord: () => read(ls(), KEYS.safeword, SafeWordZ, null),
  setSafeWord: (word: string) => ls()?.setItem(KEYS.safeword, JSON.stringify({ word, setAt: new Date().toISOString() })),
  clearSafeWord: () => ls()?.removeItem(KEYS.safeword),

  getProgress: () => read(ls(), KEYS.progress, ProgressZ, structuredClone(DEFAULT_PROGRESS)),
  addDrill: (d: DrillRecord) => {
    const p = storage.getProgress();
    p.drills.push(d);
    ls()?.setItem(KEYS.progress, JSON.stringify(p));
  },
  setQuiz: (which: "pre" | "post", score: number) => {
    const p = storage.getProgress();
    p.quiz[which] = score;
    ls()?.setItem(KEYS.progress, JSON.stringify(p));
  },

  getPrefs: () => ({ ...DEFAULT_PREFS, ...read(ls(), KEYS.prefs, PrefsZ.partial(), {}) }) as Prefs,
  setPrefs: (p: Partial<Prefs>) => {
    const next = { ...storage.getPrefs(), ...p };
    ls()?.setItem(KEYS.prefs, JSON.stringify(next));
    window.dispatchEvent(new Event("hangup:prefs"));
    return next;
  },

  getCall: <T>(schema: z.ZodType<T>) => read(ss(), KEYS.call, schema, null as T | null),
  setCall: (v: unknown) => ss()?.setItem(KEYS.call, JSON.stringify(v)),

  clearAll: () => {
    Object.values(KEYS).forEach((k) => {
      ls()?.removeItem(k);
      ss()?.removeItem(k);
    });
    window.dispatchEvent(new Event("hangup:prefs"));
  },
};

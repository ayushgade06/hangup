// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_PREFS, KEYS, storage } from "@/lib/storage";

const drill = { scenarioId: "digital-arrest", difficulty: "normal" as const, role: "experiencer" as const, outcome: "SAFE" as const, tthS: 40, spottedPct: 50, at: "2026-12-06" };

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe("storage", () => {
  it("safe word round-trips and clears", () => {
    storage.setSafeWord("mango tree");
    expect(storage.getSafeWord()?.word).toBe("mango tree");
    storage.clearSafeWord();
    expect(storage.getSafeWord()).toBeNull();
  });
  it("corrupted data resets to the default and is removed", () => {
    localStorage.setItem(KEYS.progress, "{not json");
    expect(storage.getProgress()).toEqual({ drills: [], quiz: {} });
    expect(localStorage.getItem(KEYS.progress)).toBeNull();
    localStorage.setItem(KEYS.prefs, JSON.stringify({ lang: "fr" }));
    expect(storage.getPrefs()).toEqual(DEFAULT_PREFS);
  });
  it("records drills and quiz, and clearAll really clears (no shared default mutation)", () => {
    storage.addDrill(drill);
    storage.setQuiz("pre", 4);
    expect(storage.getProgress()).toMatchObject({ drills: [drill], quiz: { pre: 4 } });
    storage.clearAll();
    expect(storage.getProgress()).toEqual({ drills: [], quiz: {} });
    expect(storage.getSafeWord()).toBeNull();
  });
  it("prefs merge over defaults", () => {
    storage.setPrefs({ lang: "hi-IN" });
    expect(storage.getPrefs()).toEqual({ ...DEFAULT_PREFS, lang: "hi-IN" });
  });
});

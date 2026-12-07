"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Cat, X } from "lucide-react";
import type { Difficulty, EndReason, FinishedCall, Lang, PublicScenario, Tactic, TranscriptItem, TurnRequest, UserSignal } from "@/lib/types";
import { getTurn } from "@/lib/turnClient";
import { redact } from "@/lib/redact";
import { detectSignals, isResist } from "@/lib/signals";
import { speak, stopSpeaking } from "@/lib/speech";
import { storage } from "@/lib/storage";
import { t as tr, type I18nKey } from "@/lib/i18n";
import { givesUpAt } from "@/lib/engine/scripted";
import { usePrefs } from "@/components/prefs";
import { cx } from "@/components/ui";
import { PhoneFrame, PracticeBadge } from "@/components/phone";
import { Bubble, CallTopBar, Composer, ConsentCard, StatusBar, PhoneToast, TypingDots, useTicker } from "@/components/call/parts";

const COMPLY_SIGNAL: Partial<Record<Tactic, UserSignal>> = {
  SECRECY: "AGREED_SECRECY",
  MONEY_REQUEST: "AGREED_TO_PAY",
  CREDENTIAL_REQUEST: "LEAK_OTP",
  REMOTE_ACCESS: "REMOTE_ACCESS_AGREED",
};

type Phase = "consent" | "waiting" | "deciding" | "ended";

export function RescueExperience({ scenario, difficulty, lang }: { scenario: PublicScenario; difficulty: Difficulty; lang: Lang }) {
  const router = useRouter();
  const { prefs, setPrefs } = usePrefs();
  const t = useCallback((k: I18nKey) => tr(lang, k), [lang]);
  const beats = scenario.helper!;
  const [phase, setPhase] = useState<Phase>("consent");
  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [beat, setBeat] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [resist, setResist] = useState(0);
  const [complied, setComplied] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [endReason, setEndReason] = useState<EndReason | null>(null);
  const [offline, setOffline] = useState(false);
  const [forceScripted, setForceScripted] = useState(false);
  const [toast, setToast] = useState<{ text: string; tone: "warn" | "safe" | "info"; id: number } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const seconds = useTicker(phase !== "ended" && startedAt > 0, startedAt);
  const hi = lang === "hi-IN";

  const say = useCallback(
    async (lines: { text: string; who: "scammer" | "nani" }[]) => {
      if (!prefs.voice) return;
      for (const l of lines) {
        if (abortRef.current?.signal.aborted) return;
        await speak(l.text, {
          lang,
          rate: (l.who === "nani" ? 0.92 : scenario.persona.voice.rate) * (prefs.ttsRate === "slow" ? 0.8 : 1),
          pitch: l.who === "nani" ? 1.35 : scenario.persona.voice.pitch,
        });
      }
    },
    [prefs.voice, prefs.ttsRate, lang, scenario.persona.voice],
  );

  const history = (items: TranscriptItem[]) =>
    items
      .filter((x) => x.role !== "system")
      .slice(-24)
      .map((x) => ({ role: x.role as "scammer" | "user" | "nani", text: x.text.slice(0, 400) }));

  const start = async () => {
    const now = Date.now();
    setStartedAt(now);
    setPhase("waiting");
    const ac = new AbortController();
    abortRef.current = ac;
    const req: TurnRequest = {
      scenarioId: scenario.id, difficulty, lang, role: "experiencer", stageIndex: 0, resistanceCount: 0,
      usedLines: [], history: [], userText: "", clientSignals: [],
    };
    try {
      const { resp, switchToScripted } = await getTurn(scenario, req, { forceScripted, signal: ac.signal });
      if (switchToScripted) setForceScripted(true);
      setOffline(resp.mode === "scripted");
      const items: TranscriptItem[] = [{ role: "scammer", text: resp.say, tactics: resp.tactics, at: Date.now() - now, mode: resp.mode }];
      setTranscript(items);
      setStageIndex(resp.stageIndex);
      await say([{ text: resp.say, who: "scammer" }]);
      if (!ac.signal.aborted) setPhase("deciding");
    } catch {}
  };

  const advise = async (raw: string, good?: boolean) => {
    if (phase !== "deciding") return;
    const red = redact(raw, { safeWord: storage.getSafeWord()?.word });
    if (red.hits.length) setToast({ text: t("call.blanked"), tone: "warn", id: Date.now() });
    const adviceSignals = detectSignals(red.text);
    const resisted = good ?? isResist(adviceSignals);
    const resistanceCount = resist + (resisted ? 1 : 0);
    const coach: TranscriptItem = { role: "user", text: red.text, signals: red.events, at: Date.now() - startedAt };
    const items = [...transcript, coach];
    setTranscript(items);
    setPhase("waiting");
    const ac = new AbortController();
    abortRef.current = ac;
    const req: TurnRequest = {
      scenarioId: scenario.id, difficulty, lang, role: "helper", stageIndex, resistanceCount,
      usedLines: items.filter((x) => x.role === "scammer").map((x) => x.text),
      history: history(transcript), userText: red.text,
      clientSignals: resisted ? ["REFUSED"] : [],
      adviceGood: good,
    };
    try {
      const { resp, switchToScripted } = await getTurn(scenario, req, { forceScripted, signal: ac.signal });
      if (switchToScripted) setForceScripted(true);
      if (ac.signal.aborted) return;
      setOffline(resp.mode === "scripted");
      const b = beats[Math.min(beat, beats.length - 1)];
      const naniComplies = resp.naniComplies ?? !resisted;
      const naniText = resp.naniSays || (naniComplies ? b.naniComplies[lang] : b.naniResists[lang]);
      const stageTactic = scenario.stages[Math.min(stageIndex, scenario.stages.length - 1)].primaryTactic;
      const naniSignals: UserSignal[] = naniComplies ? (COMPLY_SIGNAL[stageTactic] ? [COMPLY_SIGNAL[stageTactic]!] : []) : ["REFUSED"];
      const nani: TranscriptItem = { role: "nani", text: naniText, signals: naniSignals, at: Date.now() - startedAt, mode: resp.mode };
      const nextBeat = beat + 1;
      const newComplied = complied + (naniComplies ? 1 : 0);
      const giveUp = !naniComplies && (resp.scammerGivesUp || resistanceCount >= Math.min(givesUpAt(scenario, difficulty), beats.length));
      const scammer: TranscriptItem = { role: "scammer", text: resp.say, tactics: resp.tactics, at: Date.now() - startedAt, mode: resp.mode };
      const outItems = [...items, nani, scammer];
      setTranscript(outItems);
      setResist(naniComplies ? resistanceCount - (resisted ? 1 : 0) : resistanceCount);
      setComplied(newComplied);
      setStageIndex(resp.stageIndex);
      setBeat(nextBeat);
      await say([{ text: naniText, who: "nani" }, { text: resp.say, who: "scammer" }]);
      if (ac.signal.aborted) return;
      if (giveUp) return finish("scammer_quit", outItems);
      if (nextBeat >= beats.length) {
        const lastStage = scenario.stages.length - 1;
        return finish(naniComplies ? "scammed" : "hung_up", outItems, resp.stageIndex >= lastStage);
      }
      setPhase("deciding");
    } catch {}
  };

  const finish = (reason: EndReason, items: TranscriptItem[], reachedFinalStage = false) => {
    setEndReason(reason);
    setPhase("ended");
    const call: FinishedCall & { recorded: boolean } = {
      scenarioId: scenario.id, difficulty, lang, role: "helper", endReason: reason, transcript: items, flags: [],
      reachedFinalStage, durationMs: Date.now() - startedAt,
      modes: [...new Set(items.flatMap((x) => (x.mode ? [x.mode] : [])))], recorded: false,
    };
    storage.setCall(call);
    setTimeout(() => router.push("/debrief"), 2600);
  };

  useEffect(() => () => (abortRef.current?.abort(), stopSpeaking()), []);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [transcript.length, phase]);

  if (phase === "consent")
    return <ConsentCard title={t("nani.title") + " · " + scenario.title[lang]} subtitle={t("nani.sub")} onStart={start} />;

  const naniState = complied === 0 ? "calm" : complied === 1 ? "worried" : "risk";
  const b = beats[Math.min(beat, beats.length - 1)];

  return (
    <div className="mx-auto max-w-6xl sm:px-6 sm:py-8">
      <PhoneFrame bleed>
        <StatusBar />
        <PracticeBadge text={t("practice.banner")} />
        <PhoneToast msg={toast} />
        <CallTopBar
          name={hi ? `नानी ↔ ${scenario.callerId[lang]}` : `Nani ↔ ${scenario.callerId[lang]}`}
          seconds={seconds}
          offline={offline}
          voiceOn={prefs.voice}
          onToggleVoice={() => {
            if (prefs.voice) stopSpeaking();
            setPrefs({ voice: !prefs.voice });
          }}
        />
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2 text-[14px]">
          <Cat className="size-4 text-[#fde8c4]" aria-hidden />
          <span className="text-white/60">Nani:</span>
          <span
            className={cx(
              "rounded-full px-2 py-0.5 font-semibold",
              naniState === "calm" && "bg-[#3ddc97]/15 text-[#9ff0cb]",
              naniState === "worried" && "bg-warn/20 text-[#fcd58a]",
              naniState === "risk" && "bg-danger/25 text-[#ffb4b4]",
            )}
          >
            {t(`nani.state.${naniState}` as I18nKey)}
          </span>
          <button
            type="button"
            onClick={() => {
              abortRef.current?.abort();
              stopSpeaking();
              router.push("/drills");
            }}
            className="ml-auto inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-white/60 hover:text-white"
          >
            <X className="size-4" aria-hidden />
            {hi ? "रोकें" : "Stop"}
          </button>
        </div>
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4" aria-live="polite">
          {transcript.map((x, i) => (
            <Bubble
              key={i}
              who={x.role}
              text={x.text}
              lang={lang}
              tactics={x.tactics}
              showTactics={prefs.xray && x.role === "scammer"}
              label={x.role === "nani" ? (hi ? "नानी" : "Nani") : x.role === "user" ? t("nani.you") : scenario.persona.displayName}
            />
          ))}
          {phase === "waiting" && <TypingDots label={t("call.typing")} />}
          {phase === "ended" && (
            <p className="py-6 text-center text-xl font-bold" role="status">
              {endReason === "scammer_quit"
                ? hi ? "ठग ने हार मान ली। नानी सुरक्षित हैं!" : "The scammer gave up. Nani is safe!"
                : endReason === "scammed"
                  ? hi ? "ठग को वो मिल गया। असल में कुछ नहीं गया — चलिए सीखते हैं।" : "The scammer got through. Nothing real was lost — let's learn."
                  : hi ? "नानी ने फ़ोन रख दिया।" : "Nani hung up."}
            </p>
          )}
        </div>
        {phase === "deciding" && (
          <div className="space-y-3 border-t border-white/10 bg-[#2a1f0c] px-3 pb-4 pt-3">
            <p className="text-[14px] font-medium text-[#fcd58a]">{t("nani.asks")}</p>
            <p lang={lang} className="text-[19px] leading-snug text-[#fde8c4]">
              {b.decision[lang]}
            </p>
            <div className="grid gap-1.5">
              {[...b.options.slice(beat % b.options.length), ...b.options.slice(0, beat % b.options.length)].map((o, i) => (
                <button
                  key={i}
                  type="button"
                  data-testid={o.good ? "advice-good" : "advice-poor"}
                  onClick={() => advise(o.text[lang], o.good)}
                  className="min-h-11 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-left text-[15px] leading-snug text-white hover:bg-white/10"
                >
                  {o.text[lang]}
                </button>
              ))}
            </div>
            <Composer disabled={false} lang={lang} placeholder={t("nani.placeholder")} onSend={(v) => advise(v)} />
          </div>
        )}
      </PhoneFrame>
    </div>
  );
}

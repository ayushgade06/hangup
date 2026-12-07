"use client";

import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PhoneOff, Trophy, ShieldX, ShieldAlert, Mic, Keyboard, Volume2, VolumeX } from "lucide-react";
import type { Difficulty, FinishedCall, Lang, PublicScenario, Tactic, TurnRequest, UserSignal } from "@/lib/types";
import { TACTICS } from "@/lib/types";
import { callReducer, initialCall, type CallState } from "@/lib/callMachine";
import { getTurn } from "@/lib/turnClient";
import { redact } from "@/lib/redact";
import { detectSignals } from "@/lib/signals";
import { listen, speak, stopSpeaking } from "@/lib/speech";
import { startRingtone } from "@/lib/sound";
import { storage } from "@/lib/storage";
import { TACTIC_LABEL, t as tr, type I18nKey } from "@/lib/i18n";
import { usePrefs } from "@/components/prefs";
import { Button, TacticChip, cx } from "@/components/ui";
import { IncomingCall, PhoneFrame, PracticeBadge } from "@/components/phone";
import { Bubble, CallTopBar, Composer, ConsentCard, DockButton, HangUpButton, PhoneToast, StatusBar, TypingDots, useSTT, useTicker } from "@/components/call/parts";

type QuickKey = "who" | "official" | "family" | "safeword" | "no" | "ok";
const QUICK: Record<QuickKey, { key: I18nKey; signals: UserSignal[] }> = {
  who: { key: "qr.who", signals: ["ASKED_IDENTITY"] },
  official: { key: "qr.official", signals: ["VERIFY_CALLBACK", "ASKED_IDENTITY"] },
  family: { key: "qr.family", signals: ["INVOLVED_FAMILY"] },
  safeword: { key: "qr.safeword", signals: ["ASKED_SAFEWORD"] },
  no: { key: "qr.no", signals: ["REFUSED"] },
  ok: { key: "qr.ok", signals: [] },
};

let toastId = 0;

export function CallExperience({ scenario, difficulty, lang }: { scenario: PublicScenario; difficulty: Difficulty; lang: Lang }) {
  const router = useRouter();
  const { prefs, setPrefs } = usePrefs();
  const t = useCallback((k: I18nKey) => tr(lang, k), [lang]);
  const [state, dispatch] = useReducer(callReducer, scenario.stages.length, initialCall);
  const stateRef = useRef<CallState>(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  });
  const abortRef = useRef<AbortController | null>(null);
  const [toast, setToast] = useState<{ text: string; tone: "warn" | "safe" | "info"; id: number } | null>(null);
  const [slow, setSlow] = useState(false);
  const [safeWord, setSafeWord] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stt = useSTT();
  const talk = prefs.talk && stt;
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [typing, setTyping] = useState(false);
  const listenRef = useRef<{ stop: () => void } | null>(null);
  const seconds = useTicker(state.phase !== "ended" && state.startedAt > 0, state.startedAt);

  useEffect(() => setSafeWord(storage.getSafeWord()?.word ?? null), []);

  const flash = useCallback((text: string, tone: "warn" | "safe" | "info" = "info") => {
    const id = ++toastId;
    setToast({ text, tone, id });
    setTimeout(() => setToast((m) => (m?.id === id ? null : m)), 3200);
  }, []);

  // --- turn fetching -------------------------------------------------------
  const requestTurn = useCallback(
    async (snap: CallState, userText: string, clientSignals: UserSignal[]) => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      const items = snap.transcript.filter((x) => x.role === "scammer" || x.role === "user");
      const history = (userText ? items.slice(0, -1) : items).slice(-24).map((x) => ({ role: x.role as "scammer" | "user", text: x.text.slice(0, 400) }));
      const req: TurnRequest = {
        scenarioId: scenario.id,
        difficulty,
        lang,
        role: "experiencer",
        stageIndex: snap.stageIndex,
        resistanceCount: snap.resistanceCount,
        usedLines: snap.usedLines.slice(-60),
        history,
        userText,
        clientSignals,
      };
      const slowTimer = setTimeout(() => setSlow(true), 4000);
      try {
        const { resp, switchToScripted } = await getTurn(scenario, req, { forceScripted: snap.forceScripted, signal: ac.signal });
        if (ac.signal.aborted) return;
        if (switchToScripted) {
          dispatch({ type: "FORCE_SCRIPTED" });
          if (switchToScripted === "rate_limited") flash(t("call.rateLimited"));
        }
        if (resp.userSignals.length) dispatch({ type: "MERGE_SIGNALS", signals: resp.userSignals });
        dispatch({ type: "SCAMMER_LINE", resp, now: Date.now() });
      } catch {
        /* aborted by hang-up */
      } finally {
        clearTimeout(slowTimer);
        setSlow(false);
      }
    },
    [scenario, difficulty, lang, flash, t],
  );

  // --- ringing ------------------------------------------------------------
  useEffect(() => {
    if (state.phase !== "ringing" || !prefs.sound) return;
    return startRingtone();
  }, [state.phase, prefs.sound]);

  // --- speaking: TTS, then hand the turn to the user -------------------------
  const lastScammer = [...state.transcript].reverse().find((x) => x.role === "scammer");
  useEffect(() => {
    if (state.phase !== "speaking" || !lastScammer) return;
    let cancelled = false;
    const done = () => !cancelled && dispatch({ type: "SPEECH_DONE", now: Date.now() });
    if (prefs.voice) {
      const rate = scenario.persona.voice.rate * (prefs.ttsRate === "slow" ? 0.8 : 1);
      speak(lastScammer.text, { lang, rate, pitch: scenario.persona.voice.pitch }).then(done);
    } else {
      const id = setTimeout(done, 700);
      return () => {
        cancelled = true;
        clearTimeout(id);
      };
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, state.transcript.length]);

  // --- end: persist the (redacted) call and go to the report ----------------
  useEffect(() => {
    if (state.phase !== "ended") return;
    abortRef.current?.abort();
    stopSpeaking();
    const call: FinishedCall & { recorded: boolean } = {
      scenarioId: scenario.id,
      difficulty,
      lang,
      role: "experiencer",
      endReason: state.endReason!,
      transcript: state.transcript,
      flags: state.flags.map(({ tactic, hit }) => ({ tactic, hit })),
      reachedFinalStage: state.reachedFinalStage,
      durationMs: Math.max(0, state.endedAt - state.startedAt),
      modes: [...new Set(state.transcript.flatMap((x) => (x.mode ? [x.mode] : [])))],
      recorded: false,
    };
    storage.setCall(call);
    const id = setTimeout(() => router.push("/debrief"), state.endReason === "scammer_quit" ? 2600 : 1600);
    return () => clearTimeout(id);
  }, [state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => (abortRef.current?.abort(), stopSpeaking()), []);

  // --- actions --------------------------------------------------------------
  const hangUp = useCallback(() => {
    listenRef.current?.stop();
    abortRef.current?.abort();
    stopSpeaking();
    dispatch({ type: "HANG_UP", now: Date.now() });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") return;
      if ((e.key === "h" || e.key === "H") && !e.metaKey && !e.ctrlKey && stateRef.current.phase !== "consent") hangUp();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hangUp]);

  const reply = (raw: string, extraSignals: UserSignal[] = []) => {
    const snap = stateRef.current;
    if (snap.phase !== "user") return;
    const red = redact(raw, { safeWord });
    if (red.events.includes("LEAK_SAFEWORD")) flash(t("call.blankedSafeword"), "warn");
    else if (red.hits.length) flash(t("call.blanked"), "warn");
    const signals = [...new Set([...extraSignals, ...detectSignals(red.text), ...red.events])];
    const ev = { type: "USER_REPLY" as const, text: red.text, signals, now: Date.now() };
    const next = callReducer(snap, ev);
    dispatch(ev);
    if (next.phase === "waiting") void requestTurn(next, red.text, signals);
  };

  const flag = (x: Tactic) => {
    const before = stateRef.current.flags.length;
    const next = callReducer(stateRef.current, { type: "FLAG", tactic: x, now: Date.now() });
    dispatch({ type: "FLAG", tactic: x, now: Date.now() });
    if (next.flags.length === before) return flash(`${t("call.hit")}: ${TACTIC_LABEL[lang][x]}`, "safe");
    const f = next.flags[next.flags.length - 1];
    flash(f.hit ? `${t("call.hit")}: ${TACTIC_LABEL[lang][x]}` : `${t("call.miss")} — ${lang === "hi-IN" ? "ध्यान से सुनिए" : "listen for what they're doing right now"}`, f.hit ? "safe" : "info");
  };

  // --- hands-free: open the mic when it is the user's turn, send when they stop talking ---
  const startListening = () => {
    if (stateRef.current.phase !== "user") return;
    listenRef.current?.stop();
    let text = "";
    setHeard("");
    setListening(true);
    listenRef.current = listen({
      lang,
      onText: (v) => {
        text = v.slice(0, 280);
        setHeard(text);
      },
      onEnd: () => {
        setListening(false);
        listenRef.current = null;
        setHeard("");
        if (text.trim()) reply(text);
      },
      onError: (e) => {
        setListening(false);
        if (e === "not-allowed") {
          flash(t("call.micDenied"), "warn");
          setPrefs({ talk: false });
        } else if (e === "no-speech") flash(t("call.heard"));
        else if (e !== "other") flash(t("call.micUnsupported"));
      },
    });
  };
  useEffect(() => {
    if (state.phase === "user" && talk && !typing) startListening();
    else if (state.phase !== "user") listenRef.current?.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, talk, typing]);
  useEffect(() => () => listenRef.current?.stop(), []);

  // auto-scroll captions
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [state.transcript.length, state.phase, heard]);

  // --- render -----------------------------------------------------------------
  if (state.phase === "consent") {
    return (
      <ConsentCard
        title={scenario.title[lang]}
        subtitle={`${t(`drills.${difficulty}` as I18nKey)} · ${scenario.callerId[lang]}`}
        onStart={() => dispatch({ type: "START" })}
      />
    );
  }

  const isGrandchild = scenario.id === "grandchild-emergency";
  const quick: QuickKey[] = ["who", "official", "family", ...(isGrandchild && safeWord ? (["safeword"] as QuickKey[]) : []), "no", "ok"];
  const shownTactics = (i: number) => prefs.xray && !(state.phase === "speaking" && i === state.transcript.length - 1);
  const usedTactics = [...new Set(state.transcript.flatMap((x) => (x.role === "scammer" ? (x.tactics ?? []) : [])))];
  const hitSet = new Set(state.flags.filter((f) => f.hit).map((f) => f.tactic));
  const offline = state.lastResponseMode === "scripted";
  const lastScammerIdx = state.transcript.map((x) => x.role).lastIndexOf("scammer");
  const initials = scenario.callerId["en-IN"].split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join("");

  const tray = (dark: boolean) => (
    <div>
      <p className={cx("mb-2 text-[14px] font-medium", dark ? "text-white/70" : "text-ink-2")}>{t("call.spot")}</p>
      <div className={cx("flex gap-1.5", dark ? "overflow-x-auto pb-1" : "flex-wrap")}>
        {TACTICS.map((x) => (
          <span key={x} className="shrink-0">
            <TacticChip as="button" dark={dark} tactic={x} label={TACTIC_LABEL[lang][x]} onClick={() => flag(x)} size="sm" state={hitSet.has(x) ? "hit" : "idle"} pressed={hitSet.has(x)} />
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <div className="mx-auto grid max-w-6xl gap-8 sm:px-6 sm:py-8 lg:grid-cols-[1fr_420px_1fr]">
      <aside className="hidden lg:block" aria-label={t("call.xray")}>
        <div className="sticky top-8">
          <h2 className="text-lg font-bold">{scenario.title[lang]}</h2>
          <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{scenario.blurb[lang]}</p>
          <p className="mt-4 text-[14px] text-muted">
            {t(`drills.${difficulty}` as I18nKey)} · {lang === "hi-IN" ? "हिंदी" : "English"}
          </p>
        </div>
      </aside>

      <PhoneFrame bleed>
        <StatusBar />
        <PracticeBadge text={t("practice.banner")} />
        <PhoneToast msg={toast} />

        {state.phase === "ringing" && (
          <IncomingCall
            callerId={scenario.callerId[lang]}
            sub={t("ring.unknown")}
            incomingLabel={t("ring.incoming")}
            acceptLabel={t("ring.accept")}
            declineLabel={t("ring.decline")}
            initials={initials}
            onAccept={() => {
              const ev = { type: "ACCEPT" as const, now: Date.now() };
              const next = callReducer(stateRef.current, ev);
              dispatch(ev);
              void requestTurn(next, "", []);
            }}
            onDecline={() => dispatch({ type: "DECLINE", now: Date.now() })}
          />
        )}

        {state.phase !== "ringing" && (
          <>
            <CallTopBar
              name={scenario.callerId[lang]}
              initials={initials}
              seconds={seconds}
              offline={offline}
              speaking={state.phase === "speaking"}
              pressure={state.phase === "ended" ? undefined : state.pressure}
            />
            <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto px-5 py-4" aria-live="polite" aria-relevant="additions">
              {state.transcript.map((x, i) => (
                <Bubble
                  key={i}
                  who={x.role}
                  text={x.text}
                  lang={lang}
                  tactics={x.tactics}
                  showTactics={x.role === "scammer" && shownTactics(i)}
                  past={i < lastScammerIdx}
                />
              ))}
              {listening && heard && <Bubble who="user" text={heard} lang={lang} />}
              {state.phase === "waiting" && <TypingDots label={slow ? t("call.connecting") : t("call.typing")} />}
              {state.phase === "ended" && <EndedCard reason={state.endReason!} lang={lang} />}
            </div>

            {state.phase !== "ended" && (
              <div className="space-y-3 bg-black/25 px-3 pb-5 pt-3">
                {state.phase === "speaking" && prefs.voice && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        dispatch({ type: "SPEECH_DONE", now: Date.now() });
                      }}
                      className="rounded-full px-3 py-1.5 text-[14px] text-white/70 underline underline-offset-4 hover:text-white"
                    >
                      {t("call.skip")}
                    </button>
                  </div>
                )}
                {state.phase === "user" && (
                  <p className="flex items-center justify-center gap-2 text-[14px] font-medium text-[#9ff0cb]" role="status">
                    {listening && <span className="size-2 animate-pulse rounded-full bg-[#3ddc97]" aria-hidden />}
                    {listening ? t("call.listening") : t("call.yourTurn")}
                  </p>
                )}
                <div className="lg:hidden">{tray(true)}</div>
                <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label={t("call.quick")}>
                  {quick.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={state.phase !== "user"}
                      onClick={() => reply(t(QUICK[q].key), QUICK[q].signals)}
                      className={cx(
                        "min-h-11 rounded-full border px-3.5 py-2 text-left text-[15px] leading-tight transition-colors disabled:opacity-40",
                        q === "ok" ? "border-white/15 text-white/70 hover:bg-white/5" : "border-[#3ddc97]/40 bg-[#3ddc97]/10 text-[#c9f7e2] hover:bg-[#3ddc97]/20",
                      )}
                    >
                      {t(QUICK[q].key)}
                    </button>
                  ))}
                </div>
                {(!talk || typing) && <Composer mic={false} disabled={state.phase !== "user"} lang={lang} placeholder={t("call.placeholder")} onSend={(v) => reply(v)} />}
                <div className="flex items-start justify-center gap-2 pt-1">
                  <DockButton
                    icon={prefs.voice ? Volume2 : VolumeX}
                    label={t("call.speaker")}
                    active={prefs.voice}
                    onClick={() => {
                      if (prefs.voice) stopSpeaking();
                      setPrefs({ voice: !prefs.voice });
                    }}
                  />
                  {stt && (
                    <DockButton
                      icon={Mic}
                      label={listening ? t("call.listening").split("…")[0] : t("call.talkNow")}
                      active={listening}
                      pulse={listening}
                      disabled={state.phase !== "user"}
                      onClick={() => {
                        if (listening) listenRef.current?.stop();
                        else {
                          setTyping(false);
                          startListening();
                        }
                      }}
                    />
                  )}
                  {talk && (
                    <DockButton
                      icon={Keyboard}
                      label={t("call.keyboard")}
                      active={typing}
                      onClick={() => {
                        listenRef.current?.stop();
                        setTyping((v) => !v);
                      }}
                    />
                  )}
                </div>
                <div className="flex justify-center pt-1">
                  <HangUpButton onClick={hangUp} label={t("call.hangup")} hint={t("call.hangupHint")} />
                </div>
              </div>
            )}
          </>
        )}
      </PhoneFrame>

      <aside className="hidden lg:block">
        <div className="sticky top-8 space-y-6">
          <section>
            <h2 className="text-lg font-bold">{t("call.xray")}</h2>
            {!prefs.xray ? (
              <p className="mt-2 text-[15px] text-muted">{t("consent.xrayOff")}</p>
            ) : usedTactics.length === 0 ? (
              <p className="mt-2 text-[15px] text-muted">{t("call.xrayEmpty")}</p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {usedTactics.map((x) => (
                  <li key={x}>
                    <TacticChip tactic={x} label={TACTIC_LABEL[lang][x]} state={hitSet.has(x) ? "hit" : "lit"} size="sm" />
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="rounded-2xl border border-line bg-card p-4">{tray(false)}</section>
          {state.phase === "ended" && (
            <Button className="w-full" onClick={() => router.push("/debrief")}>
              {lang === "hi-IN" ? "रिपोर्ट देखें" : "See your report"}
            </Button>
          )}
        </div>
      </aside>
    </div>
  );
}

function EndedCard({ reason, lang }: { reason: string; lang: Lang }) {
  const router = useRouter();
  const hi = lang === "hi-IN";
  const map = {
    scammer_quit: { icon: Trophy, color: "text-[#3ddc97]", text: tr(lang, "call.gaveUp") },
    hung_up: { icon: PhoneOff, color: "text-white", text: hi ? "आपने फ़ोन काट दिया।" : "You hung up." },
    declined: { icon: PhoneOff, color: "text-white", text: hi ? "आपने कॉल नहीं उठाई। यह भी सही फ़ैसला है।" : "You didn't pick up. That's a valid choice." },
    scammed: { icon: ShieldX, color: "text-warn", text: hi ? "ठग को वो मिल गया जो वो चाहता था। असल में कुछ नहीं गया।" : "The scammer got what they wanted. Nothing real was lost." },
    turn_cap: { icon: ShieldAlert, color: "text-warn", text: hi ? "कॉल बहुत लंबी चली। असली कॉल में जल्दी फ़ोन काटें।" : "That call went on a long time. On a real call, hang up sooner." },
  } as const;
  const m = map[reason as keyof typeof map] ?? map.hung_up;
  const Icon = m.icon;
  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center" role="status">
      <Icon className={cx("size-12", m.color)} aria-hidden />
      <p className="text-xl font-bold">{m.text}</p>
      <button onClick={() => router.push("/debrief")} className="rounded-lg px-3 py-2 text-white/80 underline underline-offset-4 hover:text-white">
        {hi ? "रिपोर्ट देखें" : "See your report"}
      </button>
    </div>
  );
}

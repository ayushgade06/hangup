"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, PhoneOff, SendHorizontal, Lock, WifiOff, Volume2, VolumeX, ShieldCheck, Signal, Wifi, BatteryMedium } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Lang, Tactic } from "@/lib/types";
import { TACTIC_LABEL } from "@/lib/i18n";
import { usePrefs } from "@/components/prefs";
import { Button, TacticChip, Toggle, cx } from "@/components/ui";
import { isSTTSupported, listen, type ListenError } from "@/lib/speech";

export function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

export function useTicker(active: boolean, since: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [active]);
  return since ? Math.max(0, (now - since) / 1000) : 0;
}

export function useSTT() {
  const [stt, setStt] = useState(false);
  useEffect(() => setStt(isSTTSupported()), []);
  return stt;
}

export function ConsentCard({
  title,
  subtitle,
  onStart,
}: {
  title: string;
  subtitle: string;
  onStart: () => void;
}) {
  const { t, prefs, setPrefs } = usePrefs();
  const stt = useSTT();
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10 sm:py-14">
      <p className="font-semibold text-safe-ink">{subtitle}</p>
      <h1 className="mt-2 text-[2rem] font-extrabold leading-tight tracking-tight">{title}</h1>
      <div className="mt-6 rounded-2xl border border-line bg-card p-6 shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <ShieldCheck className="size-5 text-safe" aria-hidden />
          {t("consent.title")}
        </h2>
        <p className="mt-3 text-[1.05rem] leading-relaxed">{t("consent.body")}</p>
        <ul className="mt-4 space-y-2 text-ink-2">
          <li className="flex gap-2.5">
            <Lock className="mt-1 size-4 shrink-0 text-muted" aria-hidden />
            {t("consent.p1")}
          </li>
          <li className="flex gap-2.5">
            <PhoneOff className="mt-1 size-4 shrink-0 text-muted" aria-hidden />
            {t("consent.p2")}
          </li>
        </ul>
        <div className="mt-5 divide-y divide-line border-t border-line">
          <Toggle id="pref-voice" checked={prefs.voice} onChange={(v) => setPrefs({ voice: v })} label={t("consent.voice")} />
          {stt && <Toggle id="pref-talk" checked={prefs.talk} onChange={(v) => setPrefs({ talk: v })} label={t("consent.talk")} hint={t("consent.talkHint")} />}
          <Toggle id="pref-xray" checked={prefs.xray} onChange={(v) => setPrefs({ xray: v })} label={t("consent.xray")} hint={t("consent.xrayOff")} />
          <Toggle
            id="pref-slow"
            checked={prefs.ttsRate === "slow"}
            onChange={(v) => setPrefs({ ttsRate: v ? "slow" : "normal" })}
            label={prefs.lang === "hi-IN" ? "धीमी आवाज़" : "Slower speech"}
          />
          <Toggle id="pref-sound" checked={prefs.sound} onChange={(v) => setPrefs({ sound: v })} label={prefs.lang === "hi-IN" ? "रिंगटोन बजाएँ" : "Play a ringtone"} />
        </div>
        <Button size="lg" className="mt-6 w-full" onClick={onStart} autoFocus>
          {t("consent.start")}
        </Button>
      </div>
    </div>
  );
}

/** Phone status bar: real local time, signal, battery. Decorative. */
export function StatusBar() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M$/i, ""));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex items-center justify-between px-6 pb-1 pt-2.5 text-[13px] font-semibold tabular-nums text-white/85" aria-hidden>
      <span>{now}</span>
      <span className="flex items-center gap-1.5">
        <Signal className="size-3.5" />
        <Wifi className="size-3.5" />
        <BatteryMedium className="size-4" />
      </span>
    </div>
  );
}

export function CallTopBar({
  name,
  seconds,
  offline,
  voiceOn,
  onToggleVoice,
  pressure,
  speaking = false,
  initials,
}: {
  name: string;
  seconds: number;
  offline: boolean;
  voiceOn?: boolean;
  onToggleVoice?: () => void;
  pressure?: number;
  speaking?: boolean;
  initials?: string;
}) {
  const { t } = usePrefs();
  const reduce = useReducedMotion();
  return (
    <div className="relative px-4 pb-3 pt-2 text-center">
      {onToggleVoice && (
        <button
          type="button"
          onClick={onToggleVoice}
          className="absolute right-3 top-2 grid size-11 place-items-center rounded-full text-white/80 hover:bg-white/10"
          aria-label={voiceOn ? "Mute caller voice" : "Unmute caller voice"}
          aria-pressed={voiceOn}
        >
          {voiceOn ? <Volume2 className="size-5" aria-hidden /> : <VolumeX className="size-5" aria-hidden />}
        </button>
      )}
      {initials && (
        <div className="relative mx-auto mb-2 grid size-16 place-items-center">
          {speaking && !reduce && (
            <motion.span
              className="absolute inset-0 rounded-full bg-villain/50"
              initial={{ scale: 1, opacity: 0.7 }}
              animate={{ scale: 1.45, opacity: 0 }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut" }}
              aria-hidden
            />
          )}
          <span className="relative grid size-16 place-items-center rounded-full bg-gradient-to-b from-[#3b3266] to-[#221c3d] text-xl font-bold text-white/90 ring-1 ring-white/10">
            {initials}
          </span>
        </div>
      )}
      <p className="truncate px-10 text-[19px] font-semibold leading-tight">{name}</p>
      <p className="mt-0.5 flex items-center justify-center gap-2 text-[14px] tabular-nums text-white/60">
        <span>{fmtTime(seconds)}</span>
        {offline && (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[12px] text-white/80">
            <WifiOff className="size-3" aria-hidden />
            {t("call.offline")}
          </span>
        )}
      </p>
      {pressure !== undefined && (
        <div className="mx-auto mt-2.5 flex max-w-[240px] items-center gap-2" aria-label={`${t("call.pressure")} ${pressure}%`} role="meter" aria-valuenow={pressure} aria-valuemin={0} aria-valuemax={100}>
          <span className="text-[12px] text-white/50">{t("call.pressure")}</span>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-[width,background-color] duration-700"
              style={{ width: `${pressure}%`, backgroundColor: pressure > 70 ? "#e02424" : pressure > 40 ? "#f59e0b" : "#3ddc97" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/** Dialer-style round control with a label underneath. */
export function DockButton({
  icon: Icon,
  label,
  active,
  onClick,
  disabled,
  pulse,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active?: boolean;
  onClick: () => void;
  disabled?: boolean;
  pulse?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-pressed={active} className="group flex w-20 flex-col items-center gap-1.5 disabled:opacity-40">
      <span
        className={cx(
          "relative grid size-14 place-items-center rounded-full transition-colors",
          active ? "bg-white text-phone" : "bg-white/12 text-white group-hover:bg-white/20",
        )}
      >
        {pulse && <span className="absolute inset-0 animate-ping rounded-full bg-white/30" aria-hidden />}
        <Icon className="relative size-6" />
      </span>
      <span className="text-[13px] text-white/75">{label}</span>
    </button>
  );
}

export function Bubble({
  who,
  text,
  lang,
  tactics,
  showTactics,
  label,
  highlight,
  past,
}: {
  who: "scammer" | "user" | "nani" | "system";
  text: string;
  lang: Lang;
  tactics?: Tactic[];
  showTactics?: boolean;
  label?: string;
  highlight?: boolean;
  /** Earlier line: faded, like scrolled-back live captions. */
  past?: boolean;
}) {
  const reduce = useReducedMotion();
  const right = who === "user";
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cx("flex flex-col transition-opacity duration-500", right ? "items-end" : "items-start", past && "opacity-45")}
    >
      {label && <span className="mb-1 px-1 text-[12px] text-white/50">{label}</span>}
      <p
        lang={lang}
        className={cx(
          "max-w-[92%] leading-snug",
          who === "scammer" && "text-[22px] font-medium text-white",
          who === "user" && "rounded-2xl rounded-tr-md bg-[#0d3b2e] px-3.5 py-2 text-[17px] text-[#d8fbe9]",
          who === "nani" && "border-l-2 border-nani pl-3 text-[20px] text-[#fde8c4]",
          who === "system" && "bg-white/5 text-[15px] text-white/70",
          highlight && "ring-2 ring-warn",
        )}
      >
        {text}
      </p>
      <AnimatePresence>
        {showTactics && tactics && tactics.length > 0 && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: reduce ? 0 : 0.1 }}
            className="mt-1.5 flex flex-wrap gap-1.5"
          >
            {tactics.map((x) => (
              <TacticChip key={x} tactic={x} label={TACTIC_LABEL[lang][x]} state="lit" size="sm" />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function TypingDots({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 text-white/60" role="status" aria-label={label}>
      <span className="flex gap-1 rounded-2xl rounded-tl-md bg-[#2b2050] px-4 py-3.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-2 animate-bounce rounded-full bg-white/60" style={{ animationDelay: `${i * 120}ms` }} />
        ))}
      </span>
      <span className="text-[14px]">{label}</span>
    </div>
  );
}

export function HangUpButton({ onClick, label, hint }: { onClick: () => void; label: string; hint: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-keyshortcuts="H"
        className="grid size-16 place-items-center rounded-full bg-danger text-white shadow-[0_8px_24px_-6px_rgb(224_36_36/0.7)] transition-transform hover:bg-danger-ink active:scale-95"
      >
        <PhoneOff className="size-7" aria-hidden />
      </button>
      <span className="text-[13px] font-semibold text-white/90">
        {label} <span className="font-normal text-white/50">· {hint}</span>
      </span>
    </div>
  );
}

/** Text input + push-to-talk. Voice fills the input so the user can edit before sending. */
export function Composer({
  disabled,
  lang,
  placeholder,
  onSend,
  mic = true,
}: {
  disabled: boolean;
  lang: Lang;
  placeholder: string;
  onSend: (text: string) => void;
  /** Show the push-to-talk button (off when the call dock already has Talk). */
  mic?: boolean;
}) {
  const { t } = usePrefs();
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [micMsg, setMicMsg] = useState<string | null>(null);
  const [stt, setStt] = useState(false);
  const handle = useRef<{ stop: () => void } | null>(null);
  useEffect(() => setStt(isSTTSupported()), []);
  useEffect(() => () => handle.current?.stop(), []);

  const send = () => {
    const v = text.trim();
    if (!v || disabled) return;
    handle.current?.stop();
    onSend(v);
    setText("");
  };
  const toggleMic = () => {
    if (listening) {
      handle.current?.stop();
      return;
    }
    setMicMsg(null);
    setListening(true);
    handle.current = listen({
      lang,
      onText: (v) => setText(v.slice(0, 280)),
      onEnd: () => setListening(false),
      onError: (e: ListenError) => {
        setListening(false);
        if (e === "not-allowed") setMicMsg(t("call.micDenied"));
        else if (e === "unsupported") setMicMsg(t("call.micUnsupported"));
        else if (e === "no-speech") setMicMsg(lang === "hi-IN" ? "कुछ सुनाई नहीं दिया। फिर से कोशिश करें।" : "Didn't catch that. Try again.");
        else setMicMsg(lang === "hi-IN" ? "आवाज़ नहीं पहचानी गई। टैप करें या लिखें।" : "Voice didn't work. Tap or type instead.");
      },
    });
  };

  return (
    <div>
      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label className="sr-only" htmlFor="reply">
          {placeholder}
        </label>
        <div className="relative flex-1">
          <input
            id="reply"
            lang={lang}
            value={text}
            maxLength={280}
            onChange={(e) => setText(e.target.value)}
            placeholder={listening ? t("call.micStop") : placeholder}
            disabled={disabled}
            autoComplete="off"
            className="h-12 w-full rounded-full border border-white/15 bg-white/10 pl-4 pr-12 text-[17px] text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none disabled:opacity-50"
          />
          {text.length > 200 && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[12px] tabular-nums text-white/50">{280 - text.length}</span>
          )}
        </div>
        {stt && mic && (
          <button
            type="button"
            onClick={toggleMic}
            disabled={disabled}
            aria-label={listening ? t("call.micStop") : t("call.mic")}
            aria-pressed={listening}
            className={cx(
              "grid size-12 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-50",
              listening ? "bg-warn text-ink" : "bg-white/10 text-white hover:bg-white/20",
            )}
          >
            {listening ? <MicOff className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}
          </button>
        )}
        <button
          type="submit"
          disabled={disabled || !text.trim()}
          aria-label={t("call.send")}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-ink transition-opacity disabled:opacity-30"
        >
          <SendHorizontal className="size-5" aria-hidden />
        </button>
      </form>
      {micMsg && <p className="mt-1.5 px-2 text-[13px] text-white/60">{micMsg}</p>}
    </div>
  );
}

export function PhoneToast({ msg }: { msg: { text: string; tone: "warn" | "safe" | "info"; id: number } | null }) {
  return (
    <div aria-live="assertive" className="pointer-events-none absolute inset-x-3 top-3 z-20 flex justify-center">
      <AnimatePresence>
        {msg && (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cx(
              "flex max-w-[92%] items-start gap-2 rounded-xl px-3.5 py-2.5 text-[15px] font-medium leading-snug shadow-lg",
              msg.tone === "warn" && "bg-warn text-ink",
              msg.tone === "safe" && "bg-[#3ddc97] text-ink",
              msg.tone === "info" && "bg-white text-ink",
            )}
          >
            {msg.tone === "warn" && <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />}
            {msg.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

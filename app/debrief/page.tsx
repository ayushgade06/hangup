"use client";

import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { CheckCircle2, AlertTriangle, Phone, Printer, ShieldCheck, ShieldX, Star, Sparkles, ExternalLink } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { FinishedCall, ScoreMetrics } from "@/lib/types";
import { score } from "@/lib/score";
import { storage } from "@/lib/storage";
import { getPublicScenario, REAL_HELP } from "@/lib/scenarios/public";
import { staticDebrief, type DebriefOutput } from "@/lib/debrief";
import { SIGNAL_LABEL, TACTIC_LABEL, t as tr, type I18nKey } from "@/lib/i18n";
import { ButtonLink, Button, TacticChip, cx } from "@/components/ui";
import { usePrefs } from "@/components/prefs";
import { fmtTime } from "@/components/call/parts";

const CallZ = z.custom<FinishedCall & { recorded?: boolean }>(
  (v) => typeof v === "object" && v !== null && "scenarioId" in v && Array.isArray((v as FinishedCall).transcript),
);

export default function Debrief() {
  const { prefs, ready } = usePrefs();
  const [call, setCall] = useState<(FinishedCall & { recorded?: boolean }) | null | undefined>(undefined);
  const [coach, setCoach] = useState<DebriefOutput | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const c = storage.getCall(CallZ);
    setCall(c);
  }, []);

  const scenario = call ? getPublicScenario(call.scenarioId) : undefined;
  const metrics: ScoreMetrics | null = useMemo(() => (call ? score(call) : null), [call]);
  const lang = call?.lang ?? prefs.lang;
  const t = (k: I18nKey) => tr(lang, k);

  // Record progress once per call.
  useEffect(() => {
    if (!call || !metrics || call.recorded) return;
    storage.addDrill({
      scenarioId: call.scenarioId,
      difficulty: call.difficulty,
      role: call.role,
      outcome: metrics.outcome,
      tthS: metrics.durationS,
      spottedPct: metrics.spottedPct,
      at: new Date().toISOString(),
    });
    storage.setCall({ ...call, recorded: true });
  }, [call, metrics]);

  // AI coaching (redacted transcript only). Static fallback on any failure.
  useEffect(() => {
    if (!call || !metrics || !scenario) return;
    const fallback = staticDebrief(call.lang, metrics, scenario.oneRule[call.lang]);
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 14_000);
    fetch("/api/debrief", {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: ac.signal,
      body: JSON.stringify({
        scenarioId: call.scenarioId,
        difficulty: call.difficulty,
        lang: call.lang,
        role: call.role,
        transcript: call.transcript.slice(-60).map(({ role, text, tactics, signals }) => ({ role, text: text.slice(0, 400), tactics, signals })),
        metrics,
      }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: DebriefOutput) => setCoach(d))
      .catch(() => setCoach(fallback))
      .finally(() => clearTimeout(timer));
    return () => ac.abort();
  }, [call, metrics, scenario]);

  if (call === undefined || !ready) return <div className="min-h-[60vh]" />;
  if (!call || !metrics || !scenario)
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <Phone className="mx-auto size-10 text-muted" aria-hidden />
        <p className="mt-4 text-xl font-semibold">{tr(prefs.lang, "debrief.empty")}</p>
        <ButtonLink href="/drills" size="lg" className="mt-6">
          {tr(prefs.lang, "landing.cta")}
        </ButtonLink>
      </div>
    );

  const o = metrics.outcome;
  const tone = o === "SAFE" ? "safe" : o === "CLOSE_CALL" ? "warn" : "scam";
  const BadgeIcon = o === "SAFE" ? ShieldCheck : o === "CLOSE_CALL" ? AlertTriangle : ShieldX;
  const hi = lang === "hi-IN";
  const helper = call.role === "helper";
  const nextHref = helper ? `/rescue/${scenario.id}?d=hard&lang=${lang}` : `/call/${scenario.id}?d=hard&lang=${lang}`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12" lang={lang}>
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={cx(
          "overflow-hidden rounded-3xl p-7 sm:p-10",
          tone === "safe" && "bg-safe text-white",
          tone === "warn" && "bg-warn text-ink",
          tone === "scam" && "bg-ink text-white",
        )}
      >
        <p className={cx("text-[15px] font-medium", tone === "warn" ? "text-ink/70" : "text-white/75")}>
          {helper ? t("nani.title") + " · " : ""}
          {scenario.title[lang]} · {t(`drills.${call.difficulty}` as I18nKey)}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <BadgeIcon className="size-14 shrink-0" aria-hidden />
          <h1 className="text-[clamp(2.4rem,6vw,3.6rem)] font-extrabold leading-none tracking-tight" data-testid="outcome" data-outcome={o}>
            {t(`debrief.${o}` as I18nKey)}
          </h1>
          <div className="flex gap-1" aria-label={`${metrics.stars} / 3`}>
            {[0, 1, 2].map((i) => (
              <Star key={i} className={cx("size-7", i < metrics.stars ? "fill-current" : "opacity-30")} aria-hidden />
            ))}
          </div>
        </div>
        <p className="mt-4 max-w-[50ch] text-[1.15rem] leading-relaxed">{t(`debrief.${o}.sub` as I18nKey)}</p>
        {o === "SAFE" && scenario.id === "digital-arrest" && (
          <p className="mt-5 text-[15px]">
            <span className="text-xl font-bold">{t("debrief.notLost")}</span>{" "}
            <span className="opacity-80">
              — {t("debrief.notLostNote")},{" "}
              <a className="underline underline-offset-4" href="https://inc42.com/buzz/indians-lost-inr-1935-cr-to-digital-arrest-scams-in-2024-govt" target="_blank" rel="noreferrer">
                {hi ? "स्रोत" : "source"}
              </a>
            </span>
          </p>
        )}
      </motion.section>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
        {[
          [t("debrief.time"), fmtTime(metrics.durationS)],
          [t("debrief.spotted"), helper ? "—" : `${metrics.hits.length}/${metrics.tacticsUsed.length}`],
          [t("debrief.moves"), String(metrics.safeMoves.length)],
          [t("debrief.leaks"), String(metrics.leaks.length)],
        ].map(([k, v]) => (
          <div key={k} className="bg-card px-5 py-4">
            <dt className="text-[14px] text-muted">{k}</dt>
            <dd className="mt-1 text-[1.6rem] font-extrabold tabular-nums tracking-tight">{v}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8 rounded-2xl border-2 border-ink p-6">
        <h2 className="text-[15px] font-semibold text-muted">{t("debrief.rule")}</h2>
        <p className="mt-2 text-[1.5rem] font-extrabold leading-snug tracking-tight">{scenario.oneRule[lang]}</p>
      </section>

      <section className="mt-8 grid gap-6 md:grid-cols-2" aria-busy={!coach}>
        {[
          ["didWell", t("debrief.didWell"), coach?.didWell, CheckCircle2, "text-safe"],
          ["nextTime", t("debrief.nextTime"), coach?.nextTime, Sparkles, "text-warn-ink"],
        ].map(([k, title, list, Icon, color]) => {
          const I = Icon as typeof CheckCircle2;
          const items = list as string[] | undefined;
          return (
            <div key={k as string}>
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <I className={cx("size-5", color as string)} aria-hidden />
                {title as string}
              </h2>
              {!coach ? (
                <div className="mt-3 space-y-2">
                  <div className="h-4 w-4/5 animate-pulse rounded bg-ink/10" />
                  <div className="h-4 w-3/5 animate-pulse rounded bg-ink/10" />
                </div>
              ) : (
                <ul className="mt-3 space-y-2 leading-relaxed text-ink-2">
                  {(items?.length ? items : ["—"]).map((x, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-ink-2" aria-hidden />
                      {x}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </section>
      {coach && (
        <p className="mt-4 text-[14px] text-muted">
          {coach.headline && <span className="font-semibold text-ink-2">{coach.headline} </span>}
          {coach.mode === "ai" ? t("debrief.coachAi") : t("debrief.coachStatic")}
        </p>
      )}

      <section className="mt-10 rounded-2xl bg-ink p-6 text-white sm:p-8">
        <h2 className="text-lg font-bold">{t("debrief.help")}</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {REAL_HELP.map((h) => (
            <li key={h.value}>
              <a href={h.url} target={h.url.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="group block rounded-lg">
                <span className="flex items-center gap-1.5 text-[1.4rem] font-extrabold tracking-tight group-hover:underline">
                  {h.value}
                  {h.url.startsWith("http") && <ExternalLink className="size-4 opacity-60" aria-hidden />}
                </span>
                <span className="text-[15px] text-white/70">{h.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[15px] text-white/70">{t("debrief.help112")}</p>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold">{t("debrief.timeline")}</h2>
        <ol className="mt-4 space-y-3 border-l-2 border-line pl-5">
          {call.transcript.map((x, i) => {
            const moment = coach?.momentToRemember?.turnIndex === i;
            const goods = (x.signals ?? []).filter((s) => !s.startsWith("LEAK_") && !s.startsWith("AGREED") && s !== "REMOTE_ACCESS_AGREED");
            const bads = (x.signals ?? []).filter((s) => s.startsWith("LEAK_") || s.startsWith("AGREED") || s === "REMOTE_ACCESS_AGREED");
            return (
              <li key={i} className={cx("relative rounded-xl p-3", moment && "bg-warn-wash")}>
                <span
                  className={cx(
                    "absolute -left-[27px] top-4 size-3 rounded-full border-2 border-paper",
                    x.role === "scammer" ? "bg-villain" : x.role === "nani" ? "bg-nani" : "bg-safe",
                  )}
                  aria-hidden
                />
                <p className="text-[13px] font-semibold text-muted">
                  {x.role === "scammer" ? scenario.persona.displayName : x.role === "nani" ? (hi ? "नानी" : "Nani") : helper ? t("nani.you") : hi ? "आप" : "You"}
                  <span className="ml-2 font-normal tabular-nums">{fmtTime(x.at / 1000)}</span>
                </p>
                <p className="mt-0.5 leading-relaxed">{x.text}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {x.tactics?.map((tc) => (
                    <TacticChip key={tc} tactic={tc} label={TACTIC_LABEL[lang][tc]} state={metrics.hits.includes(tc) ? "hit" : "lit"} size="sm" />
                  ))}
                  {goods.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 rounded-full bg-safe-wash px-2.5 py-1 text-[13px] font-medium text-safe-ink">
                      <CheckCircle2 className="size-3.5" aria-hidden />
                      {SIGNAL_LABEL[lang][s]}
                    </span>
                  ))}
                  {bads.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 rounded-full bg-warn-wash px-2.5 py-1 text-[13px] font-medium text-warn-ink">
                      <AlertTriangle className="size-3.5" aria-hidden />
                      {SIGNAL_LABEL[lang][s]}
                    </span>
                  ))}
                </div>
                {moment && coach?.momentToRemember && <p className="mt-2 text-[15px] font-medium text-warn-ink">{coach.momentToRemember.why}</p>}
              </li>
            );
          })}
          {(call.endReason === "hung_up" || call.endReason === "declined") && (
            <li className="relative p-3">
              <span className="absolute -left-[27px] top-4 size-3 rounded-full border-2 border-paper bg-danger" aria-hidden />
              <p className="font-semibold">{SIGNAL_LABEL[lang].HUNG_UP}</p>
            </li>
          )}
        </ol>
        {call.modes.includes("scripted") && (
          <p className="mt-4 text-[14px] text-muted">{hi ? "इस कॉल के कुछ हिस्से ऑफ़लाइन स्क्रिप्ट से चले।" : "Parts of this call ran on the offline script."}</p>
        )}
      </section>

      <div className="no-print mt-10 flex flex-wrap gap-3">
        <ButtonLink href={nextHref} size="lg">
          {t("debrief.again")}
        </ButtonLink>
        {!helper && scenario.helper && (
          <ButtonLink href={`/rescue/${scenario.id}?d=normal&lang=${lang}`} size="lg" variant="secondary">
            {t("debrief.nani")}
          </ButtonLink>
        )}
        <ButtonLink href="/drills" size="lg" variant="secondary">
          {t("debrief.another")}
        </ButtonLink>
        <Button size="lg" variant="ghost" onClick={() => window.print()}>
          <Printer className="size-5" aria-hidden />
          {t("debrief.print")}
        </Button>
      </div>
    </div>
  );
}

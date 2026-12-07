"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { storage, type Progress } from "@/lib/storage";
import { QUIZ, quizScore } from "@/lib/quiz";
import { getPublicScenario } from "@/lib/scenarios/public";
import { usePrefs } from "@/components/prefs";
import { Button, ButtonLink, cx } from "@/components/ui";
import { fmtTime } from "@/components/call/parts";

export default function ProgressPage() {
  const { t, prefs } = usePrefs();
  const [p, setP] = useState<Progress | null>(null);
  const [quiz, setQuiz] = useState(false);
  const lang = prefs.lang;
  useEffect(() => setP(storage.getProgress()), []);
  if (!p) return <div className="min-h-[60vh]" />;

  const drills = p.drills;
  const safe = drills.filter((d) => d.outcome === "SAFE").length;
  const avg = drills.length ? drills.reduce((n, d) => n + d.tthS, 0) / drills.length : 0;
  const recent = drills.slice(-8);
  const which: "pre" | "post" = p.quiz.pre === undefined ? "pre" : "post";

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-[2.2rem] font-extrabold leading-tight tracking-tight">{t("progress.title")}</h1>
      {quiz ? (
        <Quiz
          onDone={(score) => {
            storage.setQuiz(which, score);
            setP(storage.getProgress());
            setQuiz(false);
          }}
        />
      ) : (
        <>
          {drills.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-line p-8 text-center">
              <p className="text-lg">{t("progress.empty")}</p>
              <ButtonLink href="/drills" className="mt-5">
                {t("landing.cta")}
              </ButtonLink>
            </div>
          ) : (
            <>
              <dl className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line">
                {[
                  [t("progress.drills"), drills.length],
                  [t("progress.safe"), `${safe}/${drills.length}`],
                  [t("progress.avg"), fmtTime(avg)],
                ].map(([k, v]) => (
                  <div key={String(k)} className="bg-card px-5 py-4">
                    <dt className="text-[14px] text-muted">{k}</dt>
                    <dd className="mt-1 text-[1.7rem] font-extrabold tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
              <section className="mt-10">
                <h2 className="text-lg font-bold">{t("progress.spotted")}</h2>
                <ul className="mt-4 space-y-2.5">
                  {recent.map((d, i) => (
                    <li key={i} className="grid grid-cols-[minmax(0,10rem)_1fr_3rem] items-center gap-3 text-[15px]">
                      <span className="truncate text-ink-2">{getPublicScenario(d.scenarioId)?.title[lang] ?? d.scenarioId}</span>
                      <span className="h-3 overflow-hidden rounded-full bg-ink/10" aria-hidden>
                        <span
                          className={cx("block h-full rounded-full", d.outcome === "SAFE" ? "bg-safe" : d.outcome === "CLOSE_CALL" ? "bg-warn" : "bg-ink")}
                          style={{ width: `${Math.max(4, d.spottedPct)}%` }}
                        />
                      </span>
                      <span className="text-right tabular-nums">{d.role === "helper" ? "—" : `${d.spottedPct}%`}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}

          <section className="mt-12 rounded-2xl border border-line bg-card p-6">
            <h2 className="text-lg font-bold">{t("progress.quiz")}</h2>
            <div className="mt-3 flex gap-8">
              <div>
                <p className="text-[14px] text-muted">{t("progress.quizPre")}</p>
                <p className="text-2xl font-extrabold tabular-nums">{p.quiz.pre === undefined ? "—" : `${p.quiz.pre}/6`}</p>
              </div>
              <div>
                <p className="text-[14px] text-muted">{t("progress.quizPost")}</p>
                <p className="text-2xl font-extrabold tabular-nums">{p.quiz.post === undefined ? "—" : `${p.quiz.post}/6`}</p>
              </div>
            </div>
            <p className="mt-3 text-[15px] text-muted">
              {lang === "hi-IN" ? "पहली ड्रिल से पहले एक बार, और तीन ड्रिल के बाद फिर से करें।" : "Take it once before your first drill, and again after three drills."}
            </p>
            <Button variant="secondary" className="mt-4" onClick={() => setQuiz(true)}>
              {t("progress.takeQuiz")}
            </Button>
          </section>

          <Button
            variant="ghost"
            className="mt-8"
            onClick={() => {
              storage.clearAll();
              setP(storage.getProgress());
            }}
          >
            {t("progress.clear")}
          </Button>
        </>
      )}
    </div>
  );
}

function Quiz({ onDone }: { onDone: (score: number) => void }) {
  const { t, prefs } = usePrefs();
  const lang = prefs.lang;
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const q = QUIZ[i];
  const chosen = answers[i];
  return (
    <section className="mt-8" aria-live="polite">
      <p className="text-[15px] text-muted">
        {t("quiz.title")} · {i + 1}/{QUIZ.length}
      </p>
      <blockquote className="mt-3 rounded-2xl bg-ink p-6 text-[1.3rem] leading-snug text-white" lang={lang}>
        {q.snippet[lang]}
      </blockquote>
      <div className="mt-4 grid gap-2">
        {q.options.map((o, k) => {
          const picked = chosen === k;
          return (
            <button
              key={k}
              type="button"
              disabled={chosen !== undefined}
              onClick={() => setAnswers((a) => Object.assign([...a], { [i]: k }))}
              className={cx(
                "flex min-h-12 items-center gap-3 rounded-xl border px-4 py-3 text-left text-[1.05rem] transition-colors",
                chosen === undefined && "border-line bg-card hover:border-ink-2/40",
                chosen !== undefined && o.safe && "border-safe bg-safe-wash",
                picked && !o.safe && "border-warn bg-warn-wash",
                chosen !== undefined && !o.safe && !picked && "border-line bg-card opacity-60",
              )}
            >
              {chosen !== undefined && o.safe && <CheckCircle2 className="size-5 shrink-0 text-safe" aria-hidden />}
              {picked && !o.safe && <XCircle className="size-5 shrink-0 text-warn-ink" aria-hidden />}
              {o.text[lang]}
            </button>
          );
        })}
      </div>
      {chosen !== undefined && <p className="mt-4 leading-relaxed text-ink-2">{q.why[lang]}</p>}
      <Button
        className="mt-6"
        disabled={chosen === undefined}
        onClick={() => (i + 1 < QUIZ.length ? setI(i + 1) : onDone(quizScore(answers)))}
      >
        {i + 1 < QUIZ.length ? t("quiz.next") : t("quiz.done")}
      </Button>
    </section>
  );
}

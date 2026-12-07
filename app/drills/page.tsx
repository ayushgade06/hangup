"use client";

import Link from "next/link";
import { useState } from "react";
import { Phone, Users } from "lucide-react";
import { SCENARIOS } from "@/lib/scenarios/public";
import { TACTIC_LABEL, type I18nKey } from "@/lib/i18n";
import type { Difficulty } from "@/lib/types";
import { usePrefs } from "@/components/prefs";
import { TacticChip, cx } from "@/components/ui";

export default function Drills() {
  const { t, prefs } = usePrefs();
  const [mode, setMode] = useState<"call" | "rescue">("call");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const lang = prefs.lang;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-[2.2rem] font-extrabold leading-tight tracking-tight">{t("drills.title")}</h1>
      <p className="mt-3 max-w-[60ch] text-[1.05rem] leading-relaxed text-ink-2">{t("drills.sub")}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <fieldset>
          <legend className="sr-only">Mode</legend>
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-ink/5 p-1.5">
            {(
              [
                ["call", Phone, "drills.mode.take", "drills.mode.takeHint"],
                ["rescue", Users, "drills.mode.save", "drills.mode.saveHint"],
              ] as const
            ).map(([m, Icon, label, hint]) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={cx(
                  "flex items-start gap-3 rounded-xl px-4 py-3 text-left transition-colors",
                  mode === m ? "bg-card shadow-[0_1px_3px_rgb(15_23_42/0.12)]" : "text-ink-2 hover:bg-white/60",
                )}
              >
                <Icon className={cx("mt-0.5 size-5 shrink-0", mode === m ? "text-safe" : "text-muted")} aria-hidden />
                <span>
                  <span className="block font-bold">{t(label as I18nKey)}</span>
                  <span className="block text-[14px] text-muted">{t(hint as I18nKey)}</span>
                </span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-[15px] font-medium text-ink-2">{t("drills.difficulty")}</legend>
          <div className="inline-flex rounded-xl border border-line bg-card p-1">
            {(["easy", "normal", "hard"] as const).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={difficulty === d}
                onClick={() => setDifficulty(d)}
                className={cx("min-h-11 rounded-lg px-4 text-[15px] font-semibold", difficulty === d ? "bg-ink text-white" : "text-ink-2 hover:bg-ink/5")}
              >
                {t(`drills.${d}` as I18nKey)}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <ul className="mt-8 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
        {SCENARIOS.map((s) => {
          const available = mode === "call" || Boolean(s.helper);
          const href = `/${mode === "call" ? "call" : "rescue"}/${s.id}?d=${difficulty}&lang=${lang}`;
          const tactics = [...new Set(s.stages.map((x) => x.primaryTactic))];
          const initials = s.callerId["en-IN"].split(/\s+/).slice(0, 2).map((w) => w[0]).join("");
          return (
            <li key={s.id} className={cx("group relative flex gap-4 p-5 sm:p-6", available && "hover:bg-paper")}>
              <div className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-[15px] font-bold text-white" aria-hidden>
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-medium text-muted">{s.callerId[lang]}</p>
                <h2 className="mt-0.5 text-[1.2rem] font-bold leading-snug">
                  {available ? (
                    <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
                      {s.title[lang]}
                    </Link>
                  ) : (
                    s.title[lang]
                  )}
                </h2>
                <p className="mt-1 max-w-[56ch] leading-relaxed text-ink-2">{s.blurb[lang]}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tactics.map((x) => (
                    <TacticChip key={x} tactic={x} label={TACTIC_LABEL[lang][x]} state="muted" size="sm" />
                  ))}
                </div>
                {!available && <p className="mt-3 text-[14px] text-muted">{t("drills.soon")}</p>}
              </div>
              {available && (
                <span className="hidden self-center rounded-xl bg-safe px-4 py-2.5 font-semibold text-white transition-colors group-hover:bg-safe-ink sm:inline-flex sm:items-center sm:gap-2" aria-hidden>
                  <Phone className="size-4" />
                  {t("drills.start")}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

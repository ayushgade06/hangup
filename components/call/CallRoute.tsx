"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { DifficultyZ, LangZ } from "@/lib/types";
import { getPublicScenario } from "@/lib/scenarios/public";
import { usePrefs } from "@/components/prefs";
import { CallExperience } from "@/components/call/CallExperience";
import { RescueExperience } from "@/components/call/RescueExperience";

function Inner({ scenarioId, mode }: { scenarioId: string; mode: "call" | "rescue" }) {
  const sp = useSearchParams();
  const { prefs, ready } = usePrefs();
  const scenario = getPublicScenario(scenarioId)!;
  const difficulty = DifficultyZ.catch("normal").parse(sp.get("d") ?? "normal");
  const langParam = LangZ.safeParse(sp.get("lang"));
  const lang = langParam.success ? langParam.data : prefs.lang;
  if (!ready) return <div className="min-h-[60vh]" />;
  // key: a fresh state machine whenever the drill parameters change
  return mode === "call" ? (
    <CallExperience key={`${scenarioId}-${difficulty}-${lang}`} scenario={scenario} difficulty={difficulty} lang={lang} />
  ) : (
    <RescueExperience key={`${scenarioId}-${difficulty}-${lang}`} scenario={scenario} difficulty={difficulty} lang={lang} />
  );
}

export function CallRoute(props: { scenarioId: string; mode: "call" | "rescue" }) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Inner {...props} />
    </Suspense>
  );
}

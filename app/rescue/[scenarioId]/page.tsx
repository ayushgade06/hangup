import { notFound } from "next/navigation";
import { getPublicScenario, SCENARIOS } from "@/lib/scenarios/public";
import { CallRoute } from "@/components/call/CallRoute";

export function generateStaticParams() {
  return SCENARIOS.filter((s) => s.helper).map((s) => ({ scenarioId: s.id }));
}

export const metadata = { title: "Save Nani" };

export default async function Page({ params }: { params: Promise<{ scenarioId: string }> }) {
  const { scenarioId } = await params;
  if (!getPublicScenario(scenarioId)?.helper) notFound();
  return <CallRoute scenarioId={scenarioId} mode="rescue" />;
}

import { notFound } from "next/navigation";
import { getPublicScenario, SCENARIOS } from "@/lib/scenarios/public";
import { CallRoute } from "@/components/call/CallRoute";

export function generateStaticParams() {
  return SCENARIOS.map((s) => ({ scenarioId: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ scenarioId: string }> }) {
  const s = getPublicScenario((await params).scenarioId);
  return { title: s ? `Practice call: ${s.title["en-IN"]}` : "Practice call" };
}

export default async function Page({ params }: { params: Promise<{ scenarioId: string }> }) {
  const { scenarioId } = await params;
  if (!getPublicScenario(scenarioId)) notFound();
  return <CallRoute scenarioId={scenarioId} mode="call" />;
}

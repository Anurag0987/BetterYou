"use client";

import Link from "next/link";
import { AppFrame } from "@/components/app-frame";
import { Button } from "@/components/button";
import { InsightPanel } from "@/components/insight-panel";
import { MetricCard } from "@/components/metric-card";
import { ProjectionChart } from "@/components/projection-chart";
import { useBetterYouStore } from "@/hooks/use-better-you-store";

export default function InsightsPage() {
  const { state, loaded, metrics, projection, saveInsights } = useBetterYouStore();

  if (!loaded) {
    return (
      <AppFrame>
        <p className="rounded-3xl border-2 border-ink bg-cream p-6 font-bold">Loading insights...</p>
      </AppFrame>
    );
  }

  if (!state.profile) {
    return (
      <AppFrame>
        <section className="rounded-[2rem] border-2 border-ink bg-cream p-8 shadow-brutal">
          <h1 className="font-display text-5xl font-black">No rival data yet.</h1>
          <p className="mt-4 text-moss">Create Better You, then record a few urges so the insight has patterns to attack.</p>
          <Link href="/onboarding">
            <Button className="mt-6" type="button" variant="primary">Create Better You</Button>
          </Link>
        </section>
      </AppFrame>
    );
  }

  return (
    <AppFrame>
      <section className="rounded-[2.5rem] border-2 border-ink bg-cream/90 p-7 shadow-brutal">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-clay">Pattern review</p>
        <h1 className="mt-3 font-display text-6xl font-black leading-none">Your relapse is data. Use it.</h1>
        <p className="mt-4 max-w-3xl text-xl leading-9 text-moss">
          The addiction is counting on you to act without thinking. These summaries keep the loop visible.
        </p>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <MetricCard label="Most common trigger" value={metrics.mostCommonTrigger} detail="The moment Better You should attack first." />
        <MetricCard label="Average delay" value={`${metrics.averageDelaySeconds}s`} detail="Delay is a form of control, even when it is short." />
        <MetricCard label="Average session cut" value={`${metrics.averageSessionReductionMinutes}m`} detail="A smaller relapse is still an improvement." />
      </section>

      <div className="mt-6">
        <InsightPanel state={state} saveInsights={saveInsights} />
      </div>

      <div className="mt-6">
        <ProjectionChart data={projection.chart} />
      </div>
    </AppFrame>
  );
}

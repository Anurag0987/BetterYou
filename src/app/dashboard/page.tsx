"use client";

import Link from "next/link";
import { useState } from "react";
import { AppFrame } from "@/components/app-frame";
import { Button } from "@/components/button";
import { InsightPanel } from "@/components/insight-panel";
import { InterventionModal } from "@/components/intervention-modal";
import { MetricCard } from "@/components/metric-card";
import { ProjectionChart } from "@/components/projection-chart";
import { useBetterYouStore } from "@/hooks/use-better-you-store";

export default function DashboardPage() {
  const { state, loaded, metrics, projection, addRecord, saveInsights, reset } = useBetterYouStore();
  const [interventionOpen, setInterventionOpen] = useState(false);

  if (!loaded) {
    return (
      <AppFrame>
        <p className="rounded-3xl border-2 border-ink bg-cream p-6 font-bold">Loading the rematch...</p>
      </AppFrame>
    );
  }

  if (!state.profile) {
    return (
      <AppFrame>
        <section className="rounded-[2rem] border-2 border-ink bg-cream p-8 shadow-brutal">
          <h1 className="font-display text-5xl font-black">Create Better You first.</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-moss">
            The rival needs your harmful habit, trigger, and intensity before it can call out the loop properly.
          </p>
          <Link href="/onboarding">
            <Button className="mt-6" type="button" variant="primary">Start onboarding</Button>
          </Link>
        </section>
      </AppFrame>
    );
  }

  const status =
    metrics.userAheadBy > 0
      ? `You are ahead by ${metrics.userAheadBy}. Enjoy it briefly. Better You is not slowing down tomorrow.`
      : metrics.gap === 0
        ? "The gap is closed. The next urge decides who moves first."
        : `Better You is ahead by ${metrics.gap}. One interrupted urge closes the gap.`;

  return (
    <AppFrame>
      <section className="rounded-[2.5rem] border-2 border-ink bg-cream/90 p-7 shadow-brutal">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-clay">You vs Better You</p>
        <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h1 className="font-display text-6xl font-black leading-none">Beat the next urge.</h1>
            <p className="mt-4 max-w-2xl text-xl leading-8 text-moss">{status}</p>
          </div>
          <Button className="text-xl" onClick={() => setInterventionOpen(true)} type="button" variant="secondary">
            The Urge Is Here
          </Button>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-[2rem] border-2 border-ink bg-ink p-6 text-cream shadow-soft">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-acid">Current You</p>
          <p className="mt-2 font-display text-6xl font-black">{metrics.controlScore}</p>
          <p className="mt-2 text-cream/75">control points</p>
        </div>
        <div className="rounded-[2rem] border-2 border-ink bg-acid p-6 text-ink shadow-soft">
          <p className="text-sm font-bold uppercase tracking-[0.2em]">Better You</p>
          <p className="mt-2 font-display text-6xl font-black">{metrics.rivalScore}</p>
          <p className="mt-2 font-bold">{metrics.gap ? `${metrics.gap} point gap` : "You caught the rival"}</p>
        </div>
        <div className="rounded-[2rem] border-2 border-ink bg-cream p-6 shadow-soft">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-clay">Next move</p>
          <div className="mt-4 grid gap-2">
            {["Delay", "Close app", "Replace", "Log relapse"].map((label) => (
              <button
                key={label}
                className="rounded-2xl border-2 border-ink bg-white/70 px-4 py-3 text-left font-bold hover:bg-acid"
                onClick={() => setInterventionOpen(true)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <MetricCard label="Urges interrupted" value={metrics.resisted + metrics.delayed + metrics.redirected + metrics.shortened} detail="Resisted, delayed, redirected, or shortened." />
        <MetricCard label="Minutes reclaimed" value={Math.round(metrics.reclaimedMinutes)} detail="Time pulled back from the loop." />
        <MetricCard label="Relapse restarts" value={metrics.relapseRecoveryCount} detail="Returned after giving in." />
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <article className="rounded-[2rem] border-2 border-ink bg-moss p-6 text-cream shadow-soft">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-acid">Current rival setup</p>
          <h2 className="mt-2 font-display text-4xl font-black">{state.profile.rivalMode}</h2>
          <div className="mt-5 grid gap-3 text-sm">
            <p><strong>Habit:</strong> {state.profile.addiction}</p>
            <p><strong>Trigger:</strong> {state.profile.trigger}</p>
            <p><strong>Most dangerous trigger:</strong> {metrics.mostCommonTrigger}</p>
            <p><strong>Best intervention so far:</strong> {metrics.mostEffectiveInterventionType}</p>
          </div>
          <Button className="mt-6" onClick={reset} type="button" variant="danger">
            Clear local data
          </Button>
        </article>
        <ProjectionChart data={projection.chart} />
      </section>

      <div className="mt-6">
        <InsightPanel state={state} saveInsights={saveInsights} />
      </div>

      <InterventionModal
        addRecord={addRecord}
        onClose={() => setInterventionOpen(false)}
        open={interventionOpen}
        state={state}
      />
    </AppFrame>
  );
}

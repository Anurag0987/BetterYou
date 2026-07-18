"use client";

import { useEffect, useState } from "react";
import { BetterYouState, getTodayKey, summarizeHistory } from "@/lib/app-state";
import { buildProjection } from "@/lib/calculations";
import { InsightResponse } from "@/lib/domain";
import { fallbackInsight } from "@/lib/fallbacks";
import { Button } from "@/components/button";

export function InsightPanel({
  state,
  saveInsights
}: {
  state: BetterYouState;
  saveInsights: (cache: BetterYouState["insightsCache"]) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<string | null>(null);
  const today = getTodayKey();
  const cached =
    state.insightsCache.date === today && state.insightsCache.dailyChallenge
      ? {
          dailyChallenge: state.insightsCache.dailyChallenge,
          weeklyInsight: state.insightsCache.weeklyInsight ?? "",
          reclaimedTimeExplanation: state.insightsCache.reclaimedTimeExplanation ?? "",
          rivalLine: state.insightsCache.rivalLine ?? ""
        }
      : null;

  async function refreshInsight() {
    if (!state.profile) {
      return;
    }

    setLoading(true);
    try {
      const projection = buildProjection(state);
      const response = await fetch("/api/insight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: state.profile,
          historySummary: summarizeHistory(state.interventions),
          projection: {
            currentWeeklyLostMinutes: projection.currentWeeklyLostMinutes,
            reductionTargetPercent: projection.reductionTargetPercent,
            yearlyReclaimedHours: projection.yearlyReclaimedHours
          }
        })
      });

      if (!response.ok) {
        throw new Error("Insight request failed");
      }

      const payload = (await response.json()) as { source: string; insight: InsightResponse };
      setSource(payload.source);
      saveInsights({
        date: today,
        dailyChallenge: payload.insight.dailyChallenge,
        weeklyInsight: payload.insight.weeklyInsight,
        reclaimedTimeExplanation: payload.insight.reclaimedTimeExplanation,
        rivalLine: payload.insight.rivalLine
      });
    } catch {
      const fallback = fallbackInsight({
        profile: state.profile,
        historySummary: summarizeHistory(state.interventions),
        projection: {
          currentWeeklyLostMinutes: buildProjection(state).currentWeeklyLostMinutes,
          reductionTargetPercent: buildProjection(state).reductionTargetPercent,
          yearlyReclaimedHours: buildProjection(state).yearlyReclaimedHours
        }
      });
      setSource("fallback");
      saveInsights({
        date: today,
        dailyChallenge: fallback.dailyChallenge,
        weeklyInsight: fallback.weeklyInsight,
        reclaimedTimeExplanation: fallback.reclaimedTimeExplanation,
        rivalLine: fallback.rivalLine
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!cached && state.profile) {
      void refreshInsight();
    }
    // Cache state intentionally gates this call; refreshInsight captures current state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.profile?.addiction]);

  const insight = cached;

  return (
    <section className="rounded-[2rem] border-2 border-ink bg-moss p-6 text-cream shadow-soft">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-acid">AI insight</p>
          <h2 className="font-display text-3xl font-black">Today&apos;s resistance challenge</h2>
        </div>
        <Button disabled={loading} onClick={refreshInsight} type="button" variant="secondary">
          {loading ? "Generating..." : "Refresh insight"}
        </Button>
      </div>

      {insight ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <InsightBlock title="Daily challenge" body={insight.dailyChallenge} />
          <InsightBlock title="Weekly pattern" body={insight.weeklyInsight} />
          <InsightBlock title="Reclaimed time" body={insight.reclaimedTimeExplanation} />
          <InsightBlock title="Better You says" body={insight.rivalLine} />
        </div>
      ) : (
        <p className="mt-5 text-cream/75">Generating a challenge. The addiction can wait.</p>
      )}
      {source ? <p className="mt-4 text-xs uppercase tracking-[0.2em] text-cream/60">Source: {source}</p> : null}
    </section>
  );
}

function InsightBlock({ title, body }: { title: string; body: string }) {
  return (
    <article className="rounded-3xl border border-cream/20 bg-cream/10 p-4">
      <h3 className="font-bold text-acid">{title}</h3>
      <p className="mt-2 leading-7 text-cream/90">{body}</p>
    </article>
  );
}

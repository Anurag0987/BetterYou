"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { BetterYouState, summarizeHistory } from "@/lib/app-state";
import { buildRecord } from "@/lib/calculations";
import {
  AddictionInterventionResponse,
  Outcome,
  addictionOptions,
  outcomeOptions,
  responseAttemptOptions,
  triggerOptions
} from "@/lib/domain";
import { fallbackIntervention } from "@/lib/fallbacks";
import { Button } from "@/components/button";
import { UrgeIntensity } from "@/components/urge-intensity";

type ApiPayload = {
  source: "gemini" | "fallback";
  intervention: AddictionInterventionResponse;
};

export function InterventionModal({
  open,
  onClose,
  state,
  addRecord
}: {
  open: boolean;
  onClose: () => void;
  state: BetterYouState;
  addRecord: (record: ReturnType<typeof buildRecord>) => void;
}) {
  const profile = state.profile;
  const [addiction, setAddiction] = useState(profile?.addiction ?? "Short videos");
  const [trigger, setTrigger] = useState(profile?.trigger ?? "I opened it automatically");
  const [urgeStrength, setUrgeStrength] = useState(profile?.urgeDifficulty ?? 3);
  const [responseAttempt, setResponseAttempt] =
    useState<(typeof responseAttemptOptions)[number]>("Delay for one minute");
  const [optionalContext, setOptionalContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<string | null>(null);
  const [intervention, setIntervention] = useState<AddictionInterventionResponse | null>(null);
  const [started, setStarted] = useState(false);
  const requestBase = useMemo(
    () =>
      profile
        ? {
            addiction,
            trigger,
            urgeStrength,
            responseAttempt,
            optionalContext,
            profile,
            historySummary: summarizeHistory(state.interventions)
          }
        : null,
    [addiction, trigger, urgeStrength, responseAttempt, optionalContext, profile, state.interventions]
  );

  async function requestIntervention(variant: "standard" | "easier" | "different") {
    if (!requestBase) {
      return;
    }

    setLoading(true);
    setStarted(false);
    try {
      const response = await fetch("/api/intervention", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...requestBase, variant })
      });
      if (!response.ok) {
        throw new Error("Intervention failed");
      }
      const payload = (await response.json()) as ApiPayload;
      setSource(payload.source);
      setIntervention(payload.intervention);
    } catch {
      setSource("fallback");
      setIntervention(fallbackIntervention({ ...requestBase, variant }));
    } finally {
      setLoading(false);
    }
  }

  function recordOutcome(outcome: Outcome) {
    if (!profile || !intervention) {
      return;
    }

    addRecord(
      buildRecord({
        state,
        profile,
        intervention,
        addiction,
        trigger,
        urgeStrength,
        responseAttempt,
        outcome
      })
    );
    setIntervention(null);
    setStarted(false);
    setOptionalContext("");
    onClose();
  }

  if (!profile) {
    return null;
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 grid place-items-center bg-ink/70 p-4"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="urge-dialog-title"
        >
          <motion.div
            animate={{ y: 0, scale: 1 }}
            className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-[2rem] border-2 border-ink bg-cream p-5 shadow-brutal"
            exit={{ y: 20, scale: 0.98 }}
            initial={{ y: 20, scale: 0.98 }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-clay">Real-time interruption</p>
                <h2 id="urge-dialog-title" className="font-display text-4xl font-black">
                  The Urge Is Here
                </h2>
                <p className="mt-2 text-moss">Stop negotiating with it. Choose your response.</p>
              </div>
              <Button onClick={onClose} type="button" variant="ghost">
                Close
              </Button>
            </div>

            {!intervention ? (
              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                <Select label="What is pulling you in?" value={addiction} onChange={setAddiction} options={addictionOptions} />
                <Select label="What is happening?" value={trigger} onChange={setTrigger} options={triggerOptions} />
                <div className="lg:col-span-2">
                  <UrgeIntensity value={urgeStrength} onChange={setUrgeStrength} />
                </div>
                <Select
                  label="What response can you attempt?"
                  value={responseAttempt}
                  onChange={setResponseAttempt}
                  options={responseAttemptOptions}
                />
                <label className="block rounded-3xl border-2 border-ink bg-white/50 p-4">
                  <span className="text-sm font-bold uppercase tracking-[0.2em] text-moss/70">
                    Optional context
                  </span>
                  <textarea
                    className="mt-3 min-h-28 w-full rounded-2xl border-2 border-ink bg-cream px-4 py-3"
                    maxLength={300}
                    value={optionalContext}
                    onChange={(event) => setOptionalContext(event.target.value)}
                    placeholder="Example: I opened Instagram while waiting for a build and now I have been scrolling for 25 minutes."
                  />
                  <span className="mt-1 block text-right text-xs text-moss/70">
                    {optionalContext.length}/300
                  </span>
                </label>
                <div className="lg:col-span-2">
                  <Button
                    className="w-full"
                    disabled={loading}
                    onClick={() => requestIntervention("standard")}
                    type="button"
                    variant="primary"
                  >
                    {loading ? "Calling Better You..." : "Generate the interruption"}
                  </Button>
                </div>
              </div>
            ) : (
              <InterventionCard
                intervention={intervention}
                loading={loading}
                source={source}
                started={started}
                onStart={() => setStarted(true)}
                onMakeEasier={() => requestIntervention("easier")}
                onTryAnother={() => requestIntervention("different")}
                onRecord={recordOutcome}
              />
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function InterventionCard({
  intervention,
  loading,
  source,
  started,
  onStart,
  onMakeEasier,
  onTryAnother,
  onRecord
}: {
  intervention: AddictionInterventionResponse;
  loading: boolean;
  source: string | null;
  started: boolean;
  onStart: () => void;
  onMakeEasier: () => void;
  onTryAnother: () => void;
  onRecord: (outcome: Outcome) => void;
}) {
  const [remaining, setRemaining] = useState(intervention.durationSeconds);

  useEffect(() => {
    setRemaining(intervention.durationSeconds);
  }, [intervention.durationSeconds]);

  useEffect(() => {
    if (!started || remaining <= 0) {
      return;
    }

    const timer = window.setTimeout(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining, started]);

  const progress = Math.round(((intervention.durationSeconds - remaining) / intervention.durationSeconds) * 100);

  return (
    <section className="mt-6 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
      <aside className="rounded-[2rem] border-2 border-ink bg-moss p-5 text-cream">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-acid">Pattern callout</p>
        <p className="mt-3 text-lg leading-7">{intervention.patternCallout}</p>
        <div className="mt-6 rounded-3xl bg-ink p-5">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-acid">Better You</p>
          <p className="mt-3 font-display text-2xl font-black leading-tight">
            &quot;{intervention.rivalTaunt}&quot;
          </p>
        </div>
        <p className="mt-5 leading-7 text-cream/80">{intervention.addictionInsight}</p>
        {intervention.safetyStatus === "supportive_escalation" ? (
          <p className="mt-4 rounded-2xl bg-cream/10 p-3 text-sm text-cream/85">
            This looks emotionally loaded. Use the short interruption, and consider reaching out to a trusted person if the distress feels unsafe.
          </p>
        ) : null}
      </aside>

      <div className="rounded-[2rem] border-2 border-ink bg-white/55 p-5">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-clay">
          {intervention.difficulty} - {intervention.durationSeconds} seconds - {intervention.controlPointsAvailable} points
        </p>
        <h3 className="mt-2 font-display text-4xl font-black">{intervention.interventionTitle}</h3>
        <div className="mt-5 rounded-[2rem] border-2 border-ink bg-ink p-5 text-cream">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-acid">Urge timer</p>
              <p className="font-display text-6xl font-black tabular-nums">{remaining}s</p>
            </div>
            <Button onClick={onStart} type="button" variant="secondary">
              {started ? "Running" : "Start timer"}
            </Button>
          </div>
          <div className="mt-4 h-4 overflow-hidden rounded-full border border-cream bg-cream/15">
            <div className="h-full bg-acid transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <ol className="mt-5 grid gap-3">
          {intervention.interventionSteps.map((step, index) => (
            <li key={step} className="rounded-2xl border-2 border-ink bg-cream p-4">
              <span className="font-black">{index + 1}.</span> {step}
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button disabled={loading} onClick={onMakeEasier} type="button" variant="ghost">
            Make Easier
          </Button>
          <Button disabled={loading} onClick={onTryAnother} type="button" variant="ghost">
            Try Another
          </Button>
        </div>

        {started ? (
          <div className="mt-5 rounded-3xl border-2 border-ink bg-acid p-4 text-ink">
            <p className="font-display text-2xl font-black">
              {remaining === 0 ? "Round complete. Who won?" : "Stay in the pause. Record honestly when ready."}
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-5">
              {outcomeOptions.map((outcome) => (
                <button
                  key={outcome}
                  className="rounded-2xl border-2 border-ink bg-cream px-3 py-2 text-sm font-bold capitalize hover:bg-white"
                  onClick={() => onRecord(outcome)}
                  type="button"
                >
                  {outcome}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {source ? <p className="mt-4 text-xs uppercase tracking-[0.2em] text-moss/60">Source: {source}</p> : null}
      </div>
    </section>
  );
}

function Select<T extends string>({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly T[];
}) {
  return (
    <label className="block rounded-3xl border-2 border-ink bg-white/50 p-4">
      <span className="text-sm font-bold uppercase tracking-[0.2em] text-moss/70">{label}</span>
      <select
        className="mt-3 w-full rounded-2xl border-2 border-ink bg-cream px-4 py-3"
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

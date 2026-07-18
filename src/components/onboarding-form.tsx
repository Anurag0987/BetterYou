"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/button";
import { UrgeIntensity } from "@/components/urge-intensity";
import {
  addictionOptions,
  motivations,
  rivalModes,
  triggerOptions
} from "@/lib/domain";
import { useBetterYouStore } from "@/hooks/use-better-you-store";

export function OnboardingForm() {
  const router = useRouter();
  const { saveProfile } = useBetterYouStore();
  const [addiction, setAddiction] = useState<(typeof addictionOptions)[number]>("Short videos");
  const [trigger, setTrigger] = useState<(typeof triggerOptions)[number]>("I opened it automatically");
  const [urgeDifficulty, setUrgeDifficulty] = useState(3);
  const [rivalMode, setRivalMode] = useState<(typeof rivalModes)[number]>("Competitive");
  const [primaryMotivation, setPrimaryMotivation] = useState<(typeof motivations)[number]>("Rest and sleep");
  const [dailyReductionTargetMinutes, setDailyReductionTargetMinutes] = useState(30);
  const [timeAvailableSeconds, setTimeAvailableSeconds] = useState(60);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveProfile({
      addiction,
      trigger,
      urgeDifficulty,
      rivalMode,
      primaryMotivation,
      dailyReductionTargetMinutes,
      timeAvailableSeconds
    });
    router.push("/dashboard");
  }

  return (
    <form onSubmit={submit} className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="rounded-[2rem] border-2 border-ink bg-cream/90 p-6 shadow-brutal">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-clay">Create Better You</p>
        <h1 className="mt-3 font-display text-5xl font-black leading-none">
          Build the rival who stops surrendering automatically.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-moss">
          Better You experiences the urge too. The difference is what happens next.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Select label="Primary harmful habit" value={addiction} onChange={setAddiction} options={addictionOptions} />
          <Select label="Most common trigger" value={trigger} onChange={setTrigger} options={triggerOptions} />
          <Select label="Rival intensity" value={rivalMode} onChange={setRivalMode} options={rivalModes} />
          <Select
            label="If time is reclaimed, it supports"
            value={primaryMotivation}
            onChange={setPrimaryMotivation}
            options={motivations}
          />
        </div>

        <div className="mt-5">
          <UrgeIntensity value={urgeDifficulty} onChange={setUrgeDifficulty} />
        </div>
      </section>

      <aside className="rounded-[2rem] border-2 border-ink bg-moss p-6 text-cream shadow-soft">
        <h2 className="font-display text-3xl font-black">The rules</h2>
        <p className="mt-3 text-cream/80">Better You mocks excuses, not people.</p>
        <div className="mt-6 grid gap-4">
          <label className="block">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-acid">
              Daily reduction target
            </span>
            <input
              className="mt-2 w-full rounded-2xl border-2 border-cream bg-cream px-4 py-3 text-ink"
              min={5}
              max={180}
              type="number"
              value={dailyReductionTargetMinutes}
              onChange={(event) => setDailyReductionTargetMinutes(Number(event.target.value))}
            />
          </label>
          <label className="block">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-acid">
              Time available during an urge
            </span>
            <select
              className="mt-2 w-full rounded-2xl border-2 border-cream bg-cream px-4 py-3 text-ink"
              value={timeAvailableSeconds}
              onChange={(event) => setTimeAvailableSeconds(Number(event.target.value))}
            >
              <option value={30}>30 seconds</option>
              <option value={60}>1 minute</option>
              <option value={120}>2 minutes</option>
              <option value={300}>5 minutes</option>
            </select>
          </label>
        </div>
        <Button className="mt-8 w-full" type="submit" variant="secondary">
          Open the rematch
        </Button>
      </aside>
    </form>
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
    <label className="block">
      <span className="text-sm font-bold uppercase tracking-[0.2em] text-moss/70">{label}</span>
      <select
        className="mt-2 w-full rounded-2xl border-2 border-ink bg-white/70 px-4 py-3"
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

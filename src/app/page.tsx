import Link from "next/link";
import { AppFrame } from "@/components/app-frame";
import { Button } from "@/components/button";

export default function LandingPage() {
  return (
    <AppFrame>
      <section className="grid min-h-[75vh] items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[2.5rem] border-2 border-ink bg-cream/90 p-8 shadow-brutal">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-clay">GenAI urge interrupter</p>
          <h1 className="mt-5 font-display text-6xl font-black leading-[0.95] md:text-7xl">
            The urge is here. Make it wait.
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-8 text-moss">
            Pick the habit, get an AI rival nudge, run a short timer, then record who won the round.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/onboarding">
              <Button type="button" variant="primary">Create Better You</Button>
            </Link>
            <Link href="/dashboard">
              <Button type="button" variant="ghost">Open dashboard</Button>
            </Link>
          </div>
        </div>

        <aside className="rounded-[2.5rem] border-2 border-ink bg-moss p-8 text-cream shadow-soft">
          <p className="font-display text-4xl font-black">Demo loop</p>
          <div className="mt-6 grid gap-3">
            {[
              "1. Choose the urge",
              "2. Gemini calls out the pattern",
              "3. Start the interruption timer",
              "4. Log resisted, delayed, shortened, redirected, or continued"
            ].map((item) => (
              <p key={item} className="rounded-2xl border border-cream/20 bg-cream/10 p-4 font-bold">
                {item}
              </p>
            ))}
          </div>
        </aside>
      </section>
    </AppFrame>
  );
}

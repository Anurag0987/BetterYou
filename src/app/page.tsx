import Link from "next/link";
import { AppFrame } from "@/components/app-frame";
import { Button } from "@/components/button";

export default function LandingPage() {
  return (
    <AppFrame>
      <section className="grid min-h-[75vh] items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[2.5rem] border-2 border-ink bg-cream/90 p-8 shadow-brutal">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-clay">GenAI addiction interruption</p>
          <h1 className="mt-5 font-display text-6xl font-black leading-[0.95] md:text-7xl">
            Beat the version of you that gives in.
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-9 text-moss">
            The fight against addiction happens one urge at a time. Better You is the version of you that refuses to surrender the next choice.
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
          <p className="font-display text-4xl font-black">The addiction wants an automatic decision.</p>
          <p className="mt-4 text-xl leading-8 text-cream/85">Make a conscious one.</p>
          <div className="mt-8 grid gap-4">
            {[
              "Recognize the urge before it becomes a session.",
              "Delay, shorten, redirect, or record the relapse honestly.",
              "Let Gemini generate a rival callout and immediate interruption.",
              "Track control score, reclaimed minutes, and the gap against Better You."
            ].map((item) => (
              <p key={item} className="rounded-2xl border border-cream/20 bg-cream/10 p-4">
                {item}
              </p>
            ))}
          </div>
        </aside>
      </section>
    </AppFrame>
  );
}

"use client";

const labels = [
  "Easy to ignore",
  "Distracting",
  "Strong",
  "Very strong",
  "Already taking control"
] as const;

export function UrgeIntensity({
  value,
  onChange
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block rounded-3xl border-2 border-ink bg-cream p-4">
      <span className="text-sm font-bold uppercase tracking-[0.2em] text-moss/70">Urge intensity</span>
      <input
        aria-label="Urge intensity"
        className="mt-4 w-full accent-ink"
        max={5}
        min={1}
        type="range"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <span className="mt-2 block font-display text-2xl font-black">
        {value}. {labels[value - 1]}
      </span>
    </label>
  );
}

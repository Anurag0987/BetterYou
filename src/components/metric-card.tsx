export function MetricCard({
  label,
  value,
  detail
}: {
  label: string;
  value: string | number;
  detail: string;
}) {
  return (
    <article className="rounded-3xl border-2 border-ink bg-cream/85 p-5 shadow-soft">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-moss/70">{label}</p>
      <p className="mt-2 font-display text-4xl font-black">{value}</p>
      <p className="mt-2 text-sm leading-6 text-moss">{detail}</p>
    </article>
  );
}

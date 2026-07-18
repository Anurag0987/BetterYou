"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

type ProjectionDatum = {
  name: string;
  lost: number;
  reclaimed: number;
  opportunity: number;
};

export function ProjectionChart({ data }: { data: ProjectionDatum[] }) {
  const summary = data
    .map((item) => `${item.name}: ${item.lost} lost minutes, ${item.reclaimed} reclaimed minutes`)
    .join(". ");

  return (
    <section className="rounded-[2rem] border-2 border-ink bg-cream/90 p-5 shadow-soft">
      <div className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-clay">Future projection</p>
          <h2 className="font-display text-3xl font-black">Addiction time vs reclaimed time</h2>
        </div>
        <p className="max-w-md text-sm text-moss">
          Money and career are optional outcomes. The chart starts with addictive behavior and time reclaimed.
        </p>
      </div>
      <p className="sr-only">{summary}</p>
      <div className="mt-5 h-72">
        <ResponsiveContainer height="100%" width="100%">
          <BarChart data={data}>
            <CartesianGrid stroke="#d3c9b4" strokeDasharray="4 4" />
            <XAxis dataKey="name" tick={{ fill: "#253b2b", fontSize: 12 }} />
            <YAxis tick={{ fill: "#253b2b", fontSize: 12 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="lost" fill="#e94f37" name="Addictive-use minutes" radius={[8, 8, 0, 0]} />
            <Bar dataKey="reclaimed" fill="#253b2b" name="Reclaimed minutes" radius={[8, 8, 0, 0]} />
            <Bar dataKey="opportunity" fill="#dfff4f" name="Optional opportunity minutes" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

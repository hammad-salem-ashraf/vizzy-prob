import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/comparison")({
  head: () => ({
    meta: [
      { title: "Method Comparison — Probabilis" },
      { name: "description", content: "Compare theoretical, experimental, Python and Excel probability results." },
    ],
  }),
  component: Comparison,
});

const ROWS = [
  { experiment: "P(Heads) — 1000 tosses", theoretical: 0.5, experimental: 0.503, python: 0.4996, excel: 0.508 },
  { experiment: "P(roll a 6) — 6000 dice", theoretical: 0.1667, experimental: 0.166, python: 0.1671, excel: 0.165 },
  { experiment: "P(Red card)", theoretical: 0.5, experimental: 0.498, python: 0.501, excel: 0.502 },
  { experiment: "P(sum=7 | first=3)", theoretical: 0.1667, experimental: 0.168, python: 0.166, excel: 0.169 },
];

function Comparison() {
  const chartData = ROWS.map((r) => ({
    name: r.experiment.split(" — ")[0],
    Theoretical: r.theoretical,
    Experimental: r.experimental,
    Python: r.python,
    Excel: r.excel,
  }));
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <span className="text-xs uppercase tracking-wider text-accent">Dashboard</span>
      <h1 className="mt-2 font-display text-5xl">Theory vs. experiment vs. code.</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Four experiments, four ways. As trials grow, every method converges to theoretical
        probability — a direct consequence of the <em>Law of Large Numbers</em>.
      </p>

      <Card className="mt-10 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left">
            <tr>
              <th className="px-4 py-3">Experiment</th>
              <th className="px-4 py-3">Theoretical</th>
              <th className="px-4 py-3">Experimental (JS)</th>
              <th className="px-4 py-3">Python</th>
              <th className="px-4 py-3">Excel</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.experiment} className="border-t">
                <td className="px-4 py-3">{r.experiment}</td>
                <td className="px-4 py-3 font-mono">{r.theoretical}</td>
                <td className="px-4 py-3 font-mono">{r.experimental}</td>
                <td className="px-4 py-3 font-mono">{r.python}</td>
                <td className="px-4 py-3 font-mono">{r.excel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card className="mt-8 p-6">
        <h3 className="font-display text-2xl">Visual comparison</h3>
        <div className="mt-4 h-96">
          <ResponsiveContainer>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Theoretical" fill="var(--color-chart-1)" />
              <Bar dataKey="Experimental" fill="var(--color-chart-2)" />
              <Bar dataKey="Python" fill="var(--color-chart-3)" />
              <Bar dataKey="Excel" fill="var(--color-chart-4)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="mt-8 bg-card-gradient p-8">
        <h3 className="font-display text-2xl">Why do the results differ?</h3>
        <ul className="mt-3 list-disc space-y-2 pl-6 text-sm text-muted-foreground">
          <li><b>Random variation:</b> any finite simulation deviates from theoretical probability.</li>
          <li><b>Law of large numbers:</b> the deviation shrinks as the number of trials grows.</li>
          <li><b>PRNG differences:</b> JavaScript's Math.random, Python's <code>random</code>, and Excel's <code>RAND()</code> use different generators.</li>
        </ul>
      </Card>
    </div>
  );
}

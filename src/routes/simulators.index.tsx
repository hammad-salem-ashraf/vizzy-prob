import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";

export const Route = createFileRoute("/simulators/")({
  component: CoinSim,
});

function CoinSim() {
  const [trials, setTrials] = useState(500);
  const [results, setResults] = useState<{ h: number; t: number } | null>(null);

  const run = () => {
    let h = 0;
    for (let i = 0; i < trials; i++) if (Math.random() < 0.5) h++;
    setResults({ h, t: trials - h });
  };

  const data = useMemo(() => {
    if (!results) return [];
    return [
      { name: "Heads", value: results.h, theoretical: trials / 2 },
      { name: "Tails", value: results.t, theoretical: trials / 2 },
    ];
  }, [results, trials]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card className="p-6">
        <h2 className="font-display text-3xl">Coin Toss</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Theoretical P(Heads) = 0.5. Run trials and watch experimental probability converge.
        </p>
        <div className="mt-6">
          <label className="text-sm font-medium">Number of tosses: <span className="font-mono">{trials}</span></label>
          <Slider min={10} max={5000} step={10} value={[trials]} onValueChange={(v) => setTrials(v[0])} className="mt-3" />
        </div>
        <Button onClick={run} className="mt-6 w-full" size="lg">Toss</Button>
        {results && (
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Stat label="Heads" value={results.h} />
            <Stat label="Tails" value={results.t} />
            <Stat label="Experimental P(H)" value={(results.h / trials).toFixed(4)} />
            <Stat label="Theoretical P(H)" value="0.5000" />
          </div>
        )}
      </Card>
      <Card className="p-6">
        <h3 className="font-display text-xl">Distribution</h3>
        <div className="mt-4 h-72">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="var(--color-chart-1)" name="Experimental" />
              <Bar dataKey="theoretical" fill="var(--color-chart-2)" name="Theoretical" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border bg-secondary/40 p-3">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl">{value}</div>
    </div>
  );
}

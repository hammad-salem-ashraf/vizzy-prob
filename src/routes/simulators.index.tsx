import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useRef, useEffect } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { exportToCsv } from "@/lib/utils";

export const Route = createFileRoute("/simulators/")({
  component: CoinSim,
});

function factorial(n: number): number {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

function combinations(n: number, k: number): number {
  return factorial(n) / (factorial(k) * factorial(n - k));
}

function CoinSim() {
  const [trials, setTrials] = useState(500);
  const [coinsPerToss, setCoinsPerToss] = useState(1);
  const [results, setResults] = useState<number[] | null>(null);
  
  const [running, setRunning] = useState(false);
  const [completedTrials, setCompletedTrials] = useState(0);
  const reqRef = useRef<number>();

  const run = () => {
    if (running) return;
    setRunning(true);
    setCompletedTrials(0);
    
    // Array of size (coinsPerToss + 1) to hold counts of 0 to coinsPerToss heads
    const c = new Array(coinsPerToss + 1).fill(0);
    let done = 0;

    const animate = () => {
      const chunkSize = Math.max(1, Math.floor(trials / 60)); 
      
      for (let i = 0; i < chunkSize && done < trials; i++) {
        let headsInToss = 0;
        for (let j = 0; j < coinsPerToss; j++) {
          if (Math.random() < 0.5) headsInToss++;
        }
        c[headsInToss]++;
        done++;
      }
      
      setResults([...c]);
      setCompletedTrials(done);

      if (done < trials) {
        reqRef.current = requestAnimationFrame(animate);
      } else {
        setRunning(false);
      }
    };

    reqRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    return () => {
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, []);

  const data = useMemo(() => {
    if (!results) return [];
    
    return results.map((val, numHeads) => {
      const theoreticalProb = combinations(coinsPerToss, numHeads) * Math.pow(0.5, coinsPerToss);
      const theoreticalCount = completedTrials * theoreticalProb;
      
      return {
        name: `${numHeads} Heads`,
        value: val,
        theoretical: theoreticalCount
      };
    });
  }, [results, coinsPerToss, completedTrials]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card className="p-6">
        <h2 className="font-display text-3xl">Coin Toss (Binomial)</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Toss multiple coins at once to see the Binomial Probability Distribution in action.
        </p>
        
        <div className="mt-6">
          <label className="text-sm font-medium">Coins per toss: <span className="font-mono">{coinsPerToss}</span></label>
          <Slider 
            min={1} max={10} step={1} 
            value={[coinsPerToss]} 
            onValueChange={(v) => {
              if (!running) {
                setCoinsPerToss(v[0]);
                setResults(null);
              }
            }} 
            disabled={running}
            className="mt-3" 
          />
        </div>
        
        <div className="mt-6">
          <label className="text-sm font-medium">Number of tosses: <span className="font-mono">{trials}</span></label>
          <Slider 
            min={10} max={5000} step={10} 
            value={[trials]} 
            onValueChange={(v) => { if (!running) setTrials(v[0]); }} 
            disabled={running}
            className="mt-3" 
          />
        </div>
        
        <Button onClick={run} className="mt-6 w-full" size="lg" disabled={running}>
          {running ? `Tossing... (${completedTrials}/${trials})` : "Toss"}
        </Button>
        
        {results && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th>Outcome</th><th>Count</th><th>Exp. P</th><th>Theo. P</th></tr>
              </thead>
              <tbody>
                {results.map((c, i) => {
                  const experimentalP = completedTrials > 0 ? (c / completedTrials) : 0;
                  const theoreticalProb = combinations(coinsPerToss, i) * Math.pow(0.5, coinsPerToss);
                  return (
                    <tr key={i} className="border-t">
                      <td className="py-2 font-mono">{i} Heads</td>
                      <td>{c}</td>
                      <td>{experimentalP.toFixed(4)}</td>
                      <td>{theoreticalProb.toFixed(4)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <Button 
              variant="outline" 
              className="mt-4 w-full"
              onClick={() => {
                const rows = results.map((c, i) => {
                  const expP = completedTrials > 0 ? (c / completedTrials) : 0;
                  const theoP = combinations(coinsPerToss, i) * Math.pow(0.5, coinsPerToss);
                  return [`${i} Heads`, c, expP.toFixed(4), theoP.toFixed(4)];
                });
                exportToCsv("coin-toss-results.csv", ["Outcome", "Count", "Experimental P", "Theoretical P"], rows);
              }}
            >
              Export to Excel (CSV)
            </Button>
          </div>
        )}
      </Card>
      <Card className="p-6">
        <h3 className="font-display text-xl">Distribution</h3>
        <div className="mt-4 h-80">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="var(--color-chart-1)" name="Experimental" animationDuration={0} />
              <Bar dataKey="theoretical" fill="var(--color-chart-2)" name="Theoretical" animationDuration={0} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

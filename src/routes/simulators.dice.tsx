import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useRef, useEffect } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { exportToCsv } from "@/lib/utils";

export const Route = createFileRoute("/simulators/dice")({ component: DiceSim });

function DiceSim() {
  const [trials, setTrials] = useState(600);
  const [counts, setCounts] = useState<number[] | null>(null);
  const [running, setRunning] = useState(false);
  const [completedTrials, setCompletedTrials] = useState(0);

  const reqRef = useRef<number>();

  const run = () => {
    if (running) return;
    setRunning(true);
    setCompletedTrials(0);
    const c = [0, 0, 0, 0, 0, 0];
    let done = 0;

    const animate = () => {
      const chunkSize = Math.max(1, Math.floor(trials / 60)); 
      
      for (let i = 0; i < chunkSize && done < trials; i++) {
        c[Math.floor(Math.random() * 6)]++;
        done++;
      }
      
      setCounts([...c]);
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
    if (!counts) return [];
    const theoretical = completedTrials / 6;
    return counts.map((v, i) => ({ face: `${i + 1}`, value: v, theoretical }));
  }, [counts, completedTrials]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card className="p-6">
        <h2 className="font-display text-3xl">Dice Roll</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Each face has theoretical probability 1/6 ≈ 0.1667. Frequency histogram on the right.
        </p>
        <div className="mt-6">
          <label className="text-sm">Rolls: <span className="font-mono">{trials}</span></label>
          <Slider 
            min={60} 
            max={6000} 
            step={60} 
            value={[trials]} 
            onValueChange={(v) => {
              if (!running) setTrials(v[0]);
            }} 
            disabled={running}
            className="mt-3" 
          />
        </div>
        <Button size="lg" className="mt-6 w-full" onClick={run} disabled={running}>
          {running ? `Rolling... (${completedTrials}/${trials})` : "Roll"}
        </Button>
        {counts && (
          <div className="mt-6">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th>Face</th><th>Count</th><th>Experimental</th><th>Theoretical</th></tr>
              </thead>
              <tbody>
                {counts.map((c, i) => {
                  const experimentalP = completedTrials > 0 ? (c / completedTrials) : 0;
                  return (
                    <tr key={i} className="border-t">
                      <td className="py-2 font-mono">{i + 1}</td>
                      <td>{c}</td>
                      <td>{experimentalP.toFixed(4)}</td>
                      <td>0.1667</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <Button 
              variant="outline" 
              className="mt-4 w-full"
              onClick={() => {
                const rows = counts.map((c, i) => {
                  const expP = completedTrials > 0 ? (c / completedTrials) : 0;
                  return [i + 1, c, expP.toFixed(4), "0.1667"];
                });
                exportToCsv("dice-roll-results.csv", ["Face", "Count", "Experimental P", "Theoretical P"], rows);
              }}
            >
              Export to Excel (CSV)
            </Button>
          </div>
        )}
      </Card>
      <Card className="p-6">
        <h3 className="font-display text-xl">Histogram</h3>
        <div className="mt-4 h-80">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="face" />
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

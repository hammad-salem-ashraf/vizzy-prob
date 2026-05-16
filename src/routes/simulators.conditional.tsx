import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/simulators/conditional")({ component: CondSim });

/**
 * Classic two-dice example.
 * Event A: sum is 7
 * Event B: first die shows 3
 * P(A | B) = P(A ∩ B) / P(B) = (1/36)/(6/36) = 1/6
 */
function CondSim() {
  const [trials, setTrials] = useState(0);
  const [a, setA] = useState(0); // sum = 7
  const [b, setB] = useState(0); // first = 3
  const [ab, setAb] = useState(0);

  const run = (n: number) => {
    let aa = a, bb = b, aabb = ab;
    for (let i = 0; i < n; i++) {
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      const eventA = d1 + d2 === 7;
      const eventB = d1 === 3;
      if (eventA) aa++;
      if (eventB) bb++;
      if (eventA && eventB) aabb++;
    }
    setA(aa); setB(bb); setAb(aabb); setTrials((t) => t + n);
  };

  const reset = () => { setTrials(0); setA(0); setB(0); setAb(0); };

  const expCond = useMemo(() => (b ? ab / b : null), [ab, b]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card className="p-6">
        <h2 className="font-display text-3xl">Conditional Probability</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Roll two dice. <b>A</b> = "sum is 7", <b>B</b> = "first die is 3". The formula:
        </p>
        <div className="mt-4 rounded-lg bg-primary px-6 py-4 text-center font-mono text-lg text-primary-foreground">
          P(A | B) = P(A ∩ B) / P(B) = 1/6 ≈ 0.1667
        </div>
        <div className="mt-6 flex gap-3">
          <Button onClick={() => run(100)}>+100 rolls</Button>
          <Button onClick={() => run(1000)}>+1000 rolls</Button>
          <Button variant="outline" onClick={reset}>Reset</Button>
        </div>
      </Card>
      <Card className="p-6">
        <h3 className="font-display text-xl">Live counts</h3>
        <table className="mt-4 w-full text-sm">
          <tbody>
            <Row label="Total trials" value={trials} />
            <Row label="A: sum = 7" value={a} />
            <Row label="B: first die = 3" value={b} />
            <Row label="A ∩ B" value={ab} />
            <Row label="Experimental P(A)" value={trials ? (a / trials).toFixed(4) : "—"} />
            <Row label="Experimental P(B)" value={trials ? (b / trials).toFixed(4) : "—"} />
            <Row label="Experimental P(A | B)" value={expCond !== null ? expCond.toFixed(4) : "—"} />
            <Row label="Theoretical P(A | B)" value="0.1667" />
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <tr className="border-t">
      <td className="py-2 text-muted-foreground">{label}</td>
      <td className="py-2 text-right font-mono">{value}</td>
    </tr>
  );
}
